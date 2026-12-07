// The manor front in the garden, after Mathilda's picture of a snowy Swedish manor at Christmas: warm yellow stucco lit
// from below, white pilasters and cornice, a slate hip roof with snow and two chimneys, a pediment with a golden dove
// medallion, lit windows with curtains, candle bridges and stars, red scalloped awnings, window boxes with greenery,
// a balcony with balustrade and wreath over glazed oak doors, a garland of lights round the entrance, stone terrace walls,
// urns, lantern posts, and white boarded side wings.
// Everything is built here from simple shapes and small painted textures; parts that share a material are merged.
import * as THREE from 'three';
import * as Doors from './doors.js';
import * as Deck from './deckwood.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

let seed = 4242; const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
function tex(w, h, draw, rep = [1, 1]) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 8; return t;
}
// collects geometry per material and merges it at the end (keeps the number of draw calls low)
class Kit {
  constructor(scene) { this.scene = scene; this.bins = new Map(); }
  put(mat, geo, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1)));
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    g.computeBoundingBox(); const front = g.boundingBox.max.z > 1.35;     // parts that stand out in front of the house
    const key = mat.uuid + (front ? 'f' : 'h');
    if (!this.bins.has(key)) this.bins.set(key, { mat, front, list: [] });
    this.bins.get(key).list.push(g);
  }
  box(mat, w, h, d, x, y, z, ry = 0) { this.put(mat, new THREE.BoxGeometry(w, h, d), x, y + h / 2, z, ry); }       // y = bottom
  done(tag) {
    const out = [];
    for (const { mat, front, list } of this.bins.values()) { const m = new THREE.Mesh(mergeGeometries(list), mat); m.userData.facade = tag; m.userData.keep = front; this.scene.add(m); out.push(m); }
    this.bins.clear(); return out;
  }
}
// box with UVs scaled to metres, so tiled textures keep their size
function boxUV(w, h, d, s = 1) {
  const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv, n = g.attributes.normal;
  for (let i = 0; i < uv.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i));
    const [a, b] = ax > 0.5 ? [d, h] : ay > 0.5 ? [w, d] : [w, h];
    uv.setXY(i, uv.getX(i) * a / s, uv.getY(i) * b / s);
  }
  return g;
}

export function buildFacade(garden, { std, glow, rect, circ, P, colliderGate }) {
  const K = new Kit(garden);
  // ---------------------------------------------------------------- textures
  const stucco = tex(512, 512, (g, w, h) => {
    g.fillStyle = '#e4c283'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) { const v = rnd(); g.fillStyle = v > 0.5 ? `rgba(255,236,190,${0.05 + rnd() * 0.08})` : `rgba(150,110,50,${0.04 + rnd() * 0.07})`; const s = 1 + rnd() * 3; g.fillRect(rnd() * w, rnd() * h, s, s); }
    for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(160,120,60,${0.03 + rnd() * 0.04})`; g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 20 + rnd() * 60, 10 + rnd() * 40, rnd() * 3, 0, 7); g.fill(); }
  }, [1, 1]);
  const slate = tex(256, 256, (g, w, h) => {
    g.fillStyle = '#6f7787'; g.fillRect(0, 0, w, h);
    for (let r = 0; r < 16; r++) for (let c = 0; c < 8; c++) {
      const v = 95 + rnd() * 40 | 0, off = r % 2 ? 16 : 0; g.fillStyle = `rgb(${v},${v + 6},${v + 18})`; g.fillRect(c * 32 + off + 1, r * 16 + 1, 30, 14);
    }
    for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(245,248,255,${0.3 + rnd() * 0.6})`; const s = 1 + rnd() * 4; g.fillRect(rnd() * w, rnd() * h, s, s * 0.6); }
    for (let r = 0; r < 16; r++) { g.fillStyle = 'rgba(240,245,255,.55)'; g.fillRect(0, r * 16 + 11, w, 4); }
  });
  const rubble = tex(512, 256, (g, w, h) => {
    g.fillStyle = '#4b4743'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 160; i++) { const x = rnd() * w, y = rnd() * h, rx = 14 + rnd() * 26, ry = 10 + rnd() * 16, v = 110 + rnd() * 70 | 0;
      g.fillStyle = `rgb(${v},${v - 6},${v - 14})`; g.beginPath(); g.ellipse(x, y, rx, ry, rnd(), 0, 7); g.fill();
      g.fillStyle = 'rgba(255,255,255,.08)'; g.beginPath(); g.ellipse(x - rx * 0.2, y - ry * 0.3, rx * 0.5, ry * 0.35, 0, 0, 7); g.fill(); }
  });
  const boards = tex(256, 256, (g, w, h) => {
    g.fillStyle = '#eee9de'; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 32) { g.fillStyle = 'rgba(120,110,95,.35)'; g.fillRect(x, 0, 2, h); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(x + 3, 0, 2, h); }
    for (let i = 0; i < 800; i++) { g.fillStyle = 'rgba(150,140,120,.06)'; g.fillRect(rnd() * w, rnd() * h, 1, 6 + rnd() * 20); }
  });
  const oak = tex(256, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#8a5326'); gr.addColorStop(0.5, '#a8652d'); gr.addColorStop(1, '#7b4720');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) { g.strokeStyle = `rgba(60,30,10,${0.08 + rnd() * 0.12})`; g.lineWidth = 1 + rnd() * 2; g.beginPath(); const x = rnd() * w; g.moveTo(x, 0); for (let y = 0; y <= h; y += 24) g.lineTo(x + Math.sin(y / 60 + i) * 5, y); g.stroke(); }
  });
  // a lit room behind the glass: warm light, white curtains on both sides, a candle bridge on the sill
  const room = (star) => tex(256, 384, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h * 0.55, 10, w / 2, h * 0.55, h * 0.7); gr.addColorStop(0, '#ffe0a0'); gr.addColorStop(0.55, '#f0a856'); gr.addColorStop(1, '#8c4f22');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (const side of [0, 1]) { const x0 = side ? w * 0.72 : 0; const cg = g.createLinearGradient(x0, 0, x0 + w * 0.28, 0);
      cg.addColorStop(0, 'rgba(255,240,215,.95)'); cg.addColorStop(0.5, 'rgba(250,225,185,.85)'); cg.addColorStop(1, 'rgba(255,240,215,.95)'); g.fillStyle = cg; g.fillRect(x0, 0, w * 0.28, h);
      for (let k = 0; k < 5; k++) { g.fillStyle = 'rgba(180,130,70,.18)'; g.fillRect(x0 + k * w * 0.056 + 4, 0, 3, h); } }
    if (star) {   // an Advent star in the window
      const cx = w / 2, cy = h * 0.3, R = w * 0.2;
      const sg = g.createRadialGradient(cx, cy, 2, cx, cy, R * 1.8); sg.addColorStop(0, 'rgba(255,250,220,1)'); sg.addColorStop(1, 'rgba(255,220,140,0)'); g.fillStyle = sg; g.fillRect(cx - R * 2, cy - R * 2, R * 4, R * 4);
      g.fillStyle = '#fff6d6'; g.beginPath();
      for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8 - Math.PI / 2, r = i % 2 ? R * 0.28 : (i % 4 ? R * 0.7 : R); g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); }
      g.closePath(); g.fill();
    }
    // candle bridge (seven lights) on the sill
    const by = h * 0.86; g.fillStyle = '#5a2c12'; g.beginPath(); g.moveTo(w * 0.2, by + 10); g.lineTo(w * 0.5, by - 18); g.lineTo(w * 0.8, by + 10); g.closePath(); g.fill();
    for (let i = 0; i < 7; i++) { const x = w * 0.26 + i * w * 0.08, y = by - 18 + Math.abs(i - 3) * 8;
      g.fillStyle = '#fff3dc'; g.fillRect(x - 3, y - 14, 6, 16); const fg = g.createRadialGradient(x, y - 20, 1, x, y - 20, 14); fg.addColorStop(0, 'rgba(255,250,220,1)'); fg.addColorStop(1, 'rgba(255,200,100,0)'); g.fillStyle = fg; g.fillRect(x - 14, y - 34, 28, 28); }
  });
  const roomStar = room(true), roomPlain = room(false);
  const valance = tex(512, 64, (g, w, h) => {
    g.clearRect(0, 0, w, h); g.fillStyle = '#9b1522'; g.fillRect(0, 0, w, h * 0.45);
    for (let i = 0; i < 8; i++) { g.beginPath(); g.arc(i * 64 + 32, h * 0.45, 32, 0, Math.PI); g.fill(); }
    g.strokeStyle = '#f6ead6'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i < 8; i++) g.arc(i * 64 + 32, h * 0.45, 30, 0, Math.PI); g.stroke();
  });
  const dove = tex(512, 512, (g, w, h) => {   // 5 Dec (evening): a white dove with its wings spread wide (after Mathilda's picture)
    const gr = g.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, w / 2); gr.addColorStop(0, '#ffd889'); gr.addColorStop(0.7, '#c98a34'); gr.addColorStop(1, '#6b3e12');
    g.fillStyle = gr; g.beginPath(); g.arc(w / 2, h / 2, w / 2, 0, 7); g.fill();
    g.translate(w / 2, h / 2 + 28);
    const white = (y0, y1) => { const q = g.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, '#ffffff'); q.addColorStop(1, '#e6e2da'); return q; };
    g.strokeStyle = 'rgba(150,140,125,.55)'; g.lineWidth = 1.6;
    // the wings: long primaries fanning up and out, shorter coverts over them
    for (const s of [-1, 1]) {
      for (let k = 0; k < 10; k++) {
        const a = -0.18 - k * 0.115, L = 205 - Math.abs(k - 3) * 9 - k * 4, wdt = 17;
        g.save(); g.translate(s * 22, -30); g.scale(s, 1); g.rotate(a);
        g.fillStyle = white(-wdt, wdt); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(L * 0.5, -wdt, L, -wdt * 0.2); g.quadraticCurveTo(L * 0.55, wdt * 0.9, 0, wdt * 0.45); g.closePath(); g.fill(); g.stroke(); g.restore();
      }
      for (let k = 0; k < 7; k++) {
        const a = -0.35 - k * 0.13, L = 112 - k * 6;
        g.save(); g.translate(s * 18, -24); g.scale(s, 1); g.rotate(a);
        g.fillStyle = '#fbfaf6'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(L * 0.5, -16, L, -4); g.quadraticCurveTo(L * 0.5, 14, 0, 10); g.closePath(); g.fill(); g.stroke(); g.restore();
      }
    }
    // the tail: a fan of feathers below
    for (let k = -3; k <= 3; k++) { g.save(); g.translate(0, 36); g.rotate(k * 0.16); g.fillStyle = white(0, 120); g.beginPath(); g.moveTo(-9, 0); g.quadraticCurveTo(-15, 70, -6, 118); g.quadraticCurveTo(0, 126, 6, 118); g.quadraticCurveTo(15, 70, 9, 0); g.closePath(); g.fill(); g.stroke(); g.restore(); }
    // body and head
    g.fillStyle = white(-80, 60); g.beginPath(); g.ellipse(0, -6, 30, 52, 0, 0, 7); g.fill(); g.stroke();
    g.beginPath(); g.arc(0, -70, 21, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#d98a6a'; g.beginPath(); g.moveTo(-5, -60); g.lineTo(0, -50); g.lineTo(5, -60); g.closePath(); g.fill();   // the beak
    g.fillStyle = '#3a2a22'; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 9, -73, 2.8, 0, 7); g.fill(); }
  });
  const starSprite = tex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,240,200,1)'); gr.addColorStop(0.35, 'rgba(255,200,120,.6)'); gr.addColorStop(1, 'rgba(255,180,90,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });

  // ---------------------------------------------------------------- materials
  const M = {
    wall: new THREE.MeshStandardMaterial({ map: stucco, color: 0xf2e6d2, roughness: 0.92, emissive: 0x2a1a06 }),
    white: new THREE.MeshStandardMaterial({ color: 0xe4ddd0, roughness: 0.7, emissive: 0x1c1a17 }),
    cream: new THREE.MeshStandardMaterial({ color: 0xe9dcc2, roughness: 0.7, emissive: 0x29251c }),
    roof: new THREE.MeshStandardMaterial({ map: slate, roughness: 0.85, emissive: 0x0c1020 }),
    snow: new THREE.MeshStandardMaterial({ color: 0xeef3ff, roughness: 0.95, emissive: 0x1a2030 }),
    chimney: new THREE.MeshStandardMaterial({ color: 0x4f5459, roughness: 0.9 }),
    stone: new THREE.MeshStandardMaterial({ map: rubble, roughness: 0.95, emissive: 0x100c08 }),
    step: new THREE.MeshStandardMaterial({ color: 0xa9a4a4, roughness: 0.85, emissive: 0x161414 }),
    boards: new THREE.MeshStandardMaterial({ map: boards, roughness: 0.8, emissive: 0x24221e }),
    oak: new THREE.MeshStandardMaterial({ map: oak, roughness: 0.5, emissive: 0x24120a }),
    red: new THREE.MeshStandardMaterial({ color: 0x9b1522, roughness: 0.6, emissive: 0x2a0408 }),
    awning: new THREE.MeshStandardMaterial({ color: 0xb8402a, roughness: 0.6, emissive: 0xd0501a, emissiveIntensity: 0.75, side: THREE.DoubleSide }),   // 6 Dec: the awnings glow orange, like the parasol
    green: new THREE.MeshStandardMaterial({ color: 0x1f3d2a, roughness: 0.95, emissive: 0x05100a }),
    brass: new THREE.MeshStandardMaterial({ color: 0xd2a457, metalness: 0.9, roughness: 0.3, emissive: 0x3a2408 }),
    iron: new THREE.MeshStandardMaterial({ color: 0x1c1b1e, roughness: 0.55, metalness: 0.4 }),
    urn: new THREE.MeshStandardMaterial({ color: 0x8d8a86, roughness: 0.8 }),
    roomStar: new THREE.MeshBasicMaterial({ map: roomStar, color: new THREE.Color(0.95, 0.88, 0.8) }),
    roomPlain: new THREE.MeshBasicMaterial({ map: roomPlain, color: new THREE.Color(0.95, 0.88, 0.8) }),
    lamp: new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.7, 1.0) }),
    valance: new THREE.MeshStandardMaterial({ map: valance, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.6, emissive: 0x7a2408 }),
    dove: new THREE.MeshBasicMaterial({ map: dove, color: new THREE.Color(1.25, 1.15, 1.0) }),
    // 6 Dec: warm light spilling under the awnings (glowing shapes, no real lights)
    spill: new THREE.MeshBasicMaterial({ map: (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 128; const g = c.getContext('2d'), q = g.createRadialGradient(64, 6, 2, 64, 30, 100); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.4, 'rgba(255,255,255,.4)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })(), color: 0xff8a3a, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }),
    spillUnder: new THREE.MeshBasicMaterial({ color: 0xa04a14, transparent: true, opacity: 1, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })
  };

  // ---------------------------------------------------------------- main house: 28 m wide, two floors, central pavilion
  const spots = { wreaths: [], urns: [], boxes: [], wings: [], wallLamps: [], lightGroups: [], windowMats: [M.roomStar, M.roomPlain] }; let boxN = 0;   // where the Blender wreaths and urns go
  const W = 28, D = 19.1, PL = 0.8, F1 = 5.0, EAVE = 11.0, PAV = 5.6;
  K.put(M.step, boxUV(W + 0.4, PL, D + 0.4, 1), 0, PL / 2, -D / 2);                                // plinth
  // 5 Dec: the entrance is a real opening — through the open doors you look into the hall itself (see app.js)
  const DX = 1.76, DT = PL + 3.6;
  { const g = boxUV(W, EAVE - PL, D, 4), idx = Array.from(g.index.array); idx.splice(24, 6); g.setIndex(idx); g.clearGroups();   // the block without its front face…
    K.put(M.wall, g, 0, PL + (EAVE - PL) / 2, -D / 2); }
  for (const [x0, x1, y0, y1] of [[-W / 2, -DX, PL, EAVE], [DX, W / 2, PL, EAVE], [-DX, DX, DT, EAVE]])   // …and a front with the doorway cut out
    K.put(M.wall, boxUV(x1 - x0, y1 - y0, 0.06, 4), (x0 + x1) / 2, (y0 + y1) / 2, -0.03);
  { // an invisible blocker just inside the doorway: nothing of the garden behind the house may show through the opening
    const mask = new THREE.Mesh(new THREE.PlaneGeometry(DX * 2 + 0.4, DT - PL + 0.4), new THREE.MeshBasicMaterial({ colorWrite: false }));
    mask.position.set(0, (PL + DT) / 2, -0.08); mask.renderOrder = -20; garden.add(mask); }
  for (const [x0, x1, y0, y1] of [[-PAV, -DX, PL, EAVE], [DX, PAV, PL, EAVE], [-DX, DX, DT, EAVE]])     // the pavilion, with the same opening
    K.put(M.wall, boxUV(x1 - x0, y1 - y0, 0.6, 4), (x0 + x1) / 2, (y0 + y1) / 2, 0.3);
  // white pilasters: house corners and pavilion corners
  for (const x of [-W / 2 + 0.35, W / 2 - 0.35]) K.box(M.white, 0.75, EAVE - PL, 0.2, x, PL, 0.1);
  for (const x of [-PAV + 0.3, PAV - 0.3]) K.box(M.white, 0.65, EAVE - PL, 0.2, x, PL, 0.7);
  // belt course between the floors and the cornice with dentils
  K.box(M.white, W + 0.2, 0.32, 0.3, 0, F1, 0.1); K.box(M.white, PAV * 2 + 0.2, 0.32, 0.3, 0, F1, 0.7);
  K.box(M.white, W + 0.8, 0.5, 0.7, 0, EAVE - 0.5, 0.1); K.box(M.white, W + 1.0, 0.16, 0.9, 0, EAVE - 0.05, 0.1);
  K.box(M.white, PAV * 2 + 0.8, 0.5, 0.7, 0, EAVE - 0.5, 0.7);
  for (let x = -W / 2; x <= W / 2; x += 0.42) K.box(M.cream, 0.18, 0.18, 0.12, x, EAVE - 0.72, Math.abs(x) < PAV ? 1.06 : 0.46);
  // hip roof (slate with snow) and the pediment over the pavilion
  {
    const y0 = EAVE + 0.1, rh = 4.2, hw = (W + 1.2) / 2, hd = (D + 1.4) / 2, rl = hw - hd * 0.92;
    const v = [[-hw, y0, hd], [hw, y0, hd], [hw, y0, -hd - 0.0], [-hw, y0, -hd], [-rl, y0 + rh, 0], [rl, y0 + rh, 0]].map(([x, y, z]) => [x, y, z - D / 2 + 0.6]);
    const tri = [[0, 1, 5], [0, 5, 4], [1, 2, 5], [2, 3, 4], [2, 4, 5], [3, 0, 4]];
    const pos = [], uv = [];
    for (const t of tri) for (const k of t) { pos.push(...v[k]); uv.push(v[k][0] / 2.2, (v[k][1] + Math.abs(v[k][2] + D / 2 - 0.6)) / 2.2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals();
    K.put(M.roof, g);
    // ridge and hip edges heavy with snow
    K.put(M.snow, new THREE.CylinderGeometry(0.16, 0.16, rl * 2, 8), 0, y0 + rh, -D / 2 + 0.6, 0, 0, Math.PI / 2);
    for (const c of [0, 1, 2, 3]) { const a = new THREE.Vector3(...v[c]), b = new THREE.Vector3(...v[c < 2 ? (c === 0 ? 4 : 5) : (c === 2 ? 5 : 4)]);
      const len = a.distanceTo(b), mid = a.clone().add(b).multiplyScalar(0.5), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
      const cg = new THREE.CylinderGeometry(0.13, 0.13, len, 8); cg.applyQuaternion(q); K.put(M.snow, cg, mid.x, mid.y, mid.z); }
    K.box(M.snow, W + 1.3, 0.14, 0.5, 0, y0 - 0.02, 0.45);                       // snow along the gutter
    // chimneys
    for (const x of [-8.5, 8.5]) { K.box(M.chimney, 1.0, 3.2, 1.0, x, y0 + rh - 1.6, -D / 2 - 1.6); K.box(M.white, 1.2, 0.2, 1.2, x, y0 + rh + 1.6, -D / 2 - 1.6); K.box(M.snow, 1.1, 0.12, 1.1, x, y0 + rh + 1.8, -D / 2 - 1.6); }
    // pediment: a triangle in yellow stucco with white raking cornices and the round dove window
    const ph = 3.4, pw = PAV + 0.4;
    const s = new THREE.Shape(); s.moveTo(-pw, 0); s.lineTo(pw, 0); s.lineTo(0, ph); s.closePath();
    const pg = new THREE.ExtrudeGeometry(s, { depth: 1.0, bevelEnabled: false }); const pu = pg.attributes.uv; for (let i = 0; i < pu.count; i++) pu.setXY(i, pu.getX(i) / 4, pu.getY(i) / 4);
    K.put(M.wall, pg, 0, EAVE, -0.1);
    const rake = Math.hypot(pw, ph), ang = Math.atan2(ph, pw);
    for (const sx of [-1, 1]) { const g2 = new THREE.BoxGeometry(rake + 0.6, 0.38, 0.5); g2.rotateZ(sx * ang); K.put(M.white, g2, sx * -pw / 2, EAVE + ph / 2 + 0.12, 0.85);
      const sg = new THREE.BoxGeometry(rake + 0.5, 0.1, 0.55); sg.rotateZ(sx * ang); K.put(M.snow, sg, sx * -pw / 2, EAVE + ph / 2 + 0.36, 0.85); }
    K.box(M.white, pw * 2 + 0.6, 0.3, 0.5, 0, EAVE - 0.05, 0.85);
    const med = new THREE.Mesh(new THREE.CircleGeometry(1.0, 48), M.dove); med.position.set(0, EAVE + 1.35, 0.92); garden.add(med);
    K.put(M.white, new THREE.TorusGeometry(1.08, 0.12, 10, 48), 0, EAVE + 1.35, 0.92);
  }
  // ---------------------------------------------------------------- faces (5 Dec): the back and the sides get the same details as the front.
  // A face is a frame on a wall: local x along the wall, y up, local z out of the wall.
  function face(x0, z0, ry) {
    const m = new THREE.Matrix4().makeRotationY(ry).setPosition(x0, 0, z0), grp = new THREE.Group(); grp.position.set(x0, 0, z0); grp.rotation.y = ry; garden.add(grp);
    const F = {
      ry, m,
      put(mat, geo, x = 0, y = 0, z = 0, r1 = 0, rx = 0, rz = 0) { const g = geo.index ? geo.toNonIndexed() : geo.clone(); g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, r1, rz)), new THREE.Vector3(1, 1, 1))); g.applyMatrix4(m); K.put(mat, g); },
      box(mat, w, h, d, x, y, z, r1 = 0) { F.put(mat, new THREE.BoxGeometry(w, h, d), x, y + h / 2, z, r1); },
      add(mesh) { grp.add(mesh); },
      pt(x, y, z) { const v = new THREE.Vector3(x, y, z).applyMatrix4(m); return [v.x, v.y, v.z]; }
    };
    return F;
  }
  const FRONT = { ry: 0, put: (...a) => K.put(...a), box: (...a) => K.box(...a), add: m => garden.add(m), pt: (x, y, z) => [x, y, z] };
  // ---------------------------------------------------------------- windows
  function windowAt(x, y, w, h, zf, star, awning, box, F = FRONT) {
    const fr = 0.12;
    F.box(M.white, w + 0.5, h + 0.5, 0.12, x, y - 0.25, zf);                                        // surround
    F.box(M.white, w + 0.8, 0.2, 0.3, x, y + h + 0.25, zf + 0.05);                                  // head
    F.box(M.white, w + 0.5, 0.12, 0.35, x, y - 0.12, zf + 0.08);                                    // sill
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(w, h), star ? M.roomStar : M.roomPlain); glass.position.set(x, y + h / 2, zf + 0.07); F.add(glass);
    F.box(M.cream, fr, h, 0.06, x, y, zf + 0.1); for (const k of [1 / 3, 2 / 3]) F.box(M.cream, w, 0.06, 0.06, x, y + h * k, zf + 0.1);
    for (const s of [-1, 1]) F.box(M.cream, fr, h, 0.08, x + s * (w / 2 - fr / 2), y, zf + 0.1);
    if (awning) {   // red scalloped awning, sloping out over the window, snow on top
      const g = new THREE.PlaneGeometry(w + 0.5, 0.9); g.rotateX(-1.05); F.put(M.awning, g, x, y + h + 0.5, zf + 0.42);
      const sn = new THREE.PlaneGeometry(w + 0.5, 0.75); sn.rotateX(-1.12); F.put(M.snow, sn, x, y + h + 0.56, zf + 0.39);
      const v = new THREE.Mesh(new THREE.PlaneGeometry(w + 0.5, 0.32), M.valance); v.position.set(x, y + h + 0.02, zf + 0.82); F.add(v);
      // 6 Dec: warm light under the awning: a string of bulbs along its edge and a soft glow on the wall below it
      { const gid = 'awning' + (boxN++); lights.push(...Array.from({ length: 11 }, (_, i) => Object.assign(F.pt(x - (w + 0.4) / 2 + i * (w + 0.4) / 10, y + h - 0.17 - (i % 2) * 0.04, zf + 0.84), { g: gid }))); }
      { const sp = new THREE.Mesh(new THREE.PlaneGeometry(w + 1.1, 1.5), M.spill); sp.position.set(x, y + h - 0.2, zf + 0.23); sp.renderOrder = 3; F.add(sp);
        const un = new THREE.PlaneGeometry(w + 0.5, 0.9); un.rotateX(-1.05); const u = new THREE.Mesh(un, M.spillUnder); u.position.set(x, y + h + 0.47, zf + 0.42); u.renderOrder = 3; F.add(u); }
    }
    if (box) {      // window box: greenery, red berries, little lights
      { const [bx, by, bz] = F.pt(x, y - 0.56, zf + 0.27); spots.boxes.push({ x: bx, y: by, z: bz, ry: F.ry }); }   // 5 Dec: the Blender window box
      { const gid = 'box' + (boxN++); lights.push(...Array.from({ length: 9 }, (_, i) => Object.assign(F.pt(x - w / 2 - 0.1 + i * (w + 0.2) / 8, y + 0.02 + Math.sin(i) * 0.05, zf + 0.46), { g: gid }))); }
    }
  }
  const lights = [];
  for (const s of [-1, 1]) for (const x of [7.6, 10.1, 12.6]) {
    windowAt(s * x, 1.55, 1.45, 2.65, 0.02, false, true, false);    // ground floor: awnings
    windowAt(s * x, 6.25, 1.35, 2.5, 0.02, true, false, true);      // upper floor: stars and window boxes
  }
  for (const [F, len, xs] of [[face(0, -D, Math.PI), W, [-11.7, -9.1, -6.5, -3.9, -1.3, 1.3, 3.9, 6.5, 9.1, 11.7]],
                              [face(W / 2, -D / 2, Math.PI / 2), D, [-7.0, -2.4, 2.4, 7.0]], [face(-W / 2, -D / 2, -Math.PI / 2), D, [-7.0, -2.4, 2.4, 7.0]]]) {
    for (const x of xs) { if (!(len === W && x === 11.7)) windowAt(x, 1.55, 1.45, 2.65, 0.02, false, true, false, F); windowAt(x, 6.25, 1.35, 2.5, 0.02, true, false, true, F); }   // 7 Dec: at the back, the kitchen's garden doors instead of one window
    for (const x of [-len / 2 + 0.35, len / 2 - 0.35]) F.box(M.white, 0.75, EAVE - PL, 0.2, x, PL, 0.1);
    F.box(M.white, len + 0.2, 0.32, 0.3, 0, F1, 0.1);
    F.box(M.white, len + 0.8, 0.5, 0.7, 0, EAVE - 0.5, 0.1); F.box(M.white, len + 1.0, 0.16, 0.9, 0, EAVE - 0.05, 0.1);
    for (let x = -len / 2; x <= len / 2; x += 0.42) F.box(M.cream, 0.18, 0.18, 0.12, x, EAVE - 0.72, 0.46);
  }
  // pavilion: upper French doors onto the balcony, ground-floor side lights by the entrance
  for (const s of [-1, 1]) windowAt(s * 4.15, 5.62, 1.2, 2.75, 0.62, true, false, false);   // two balcony doors, where the upper windows are inside the hall
  for (const s of [-1, 1]) windowAt(s * 3.6, 1.6, 1.0, 2.8, 0.62, false, false, false);
  // balcony with stone balustrade, snow, wreath and red bow
  K.box(M.white, 10.2, 0.35, 2.0, 0, 5.15, 1.1); K.box(M.snow, 10.0, 0.08, 1.9, 0, 5.5, 1.1);
  for (let i = 0; i <= 32; i++) { const x = -4.8 + i * 0.3; K.put(M.white, new THREE.CylinderGeometry(0.07, 0.1, 0.75, 8), x, 5.95, 2.0); K.put(M.white, new THREE.SphereGeometry(0.1, 8, 6), x, 5.9, 2.0); }
  K.box(M.white, 10.2, 0.16, 0.36, 0, 6.32, 2.0); K.box(M.snow, 10.2, 0.07, 0.34, 0, 6.48, 2.0);
  for (const x of [-4.95, 0, 4.95]) { K.box(M.white, 0.45, 1.25, 0.45, x, 5.5, 2.0); K.box(M.snow, 0.5, 0.08, 0.5, x, 6.75, 2.0); }
  for (const x of [-4.8, 4.8]) K.box(M.white, 0.35, 0.5, 1.8, x, 4.7, 1.05);     // brackets under the balcony
  spots.wreaths.push({ parent: garden, x: 0, y: 7.45, z: 0.72, s: 1.45 });     // 5 Dec: the Blender wreath (see gardenmodels.js)
  for (let i = 0; i < 30; i++) { const a = i / 30 * Math.PI * 2; lights.push(Object.assign([Math.cos(a) * 0.55, 7.45 + Math.sin(a) * 0.55, 0.95], { g: 'wreath' })); }
  // entrance surround and a garland of lights round it
  K.box(M.white, 5.0, 0.4, 0.3, 0, 4.4, 0.7); for (const s of [-1, 1]) K.box(M.white, 0.35, 3.6, 0.3, s * 2.1, 0.8, 0.7);
  {
    const pts = [new THREE.Vector3(-2.35, 0.9, 0.95), new THREE.Vector3(-2.4, 3.2, 0.95), new THREE.Vector3(-1.6, 4.65, 0.98), new THREE.Vector3(0, 4.8, 1.0), new THREE.Vector3(1.6, 4.65, 0.98), new THREE.Vector3(2.4, 3.2, 0.95), new THREE.Vector3(2.35, 0.9, 0.95)];
    const curve = new THREE.CatmullRomCurve3(pts);
    spots.garland = true;   // 5 Dec: the evergreen garland is the Blender model, the lights stay here
    for (let i = 0; i <= 90; i++) { const p = curve.getPoint(i / 90); lights.push(Object.assign([p.x + (rnd() - 0.5) * 0.3, p.y + (rnd() - 0.5) * 0.3, p.z + 0.18], { g: 'garland' })); }
  }
  // wall lanterns beside the entrance
  for (const s of [-1, 1]) {
    const x = s * 2.85;
    K.box(M.iron, 0.08, 0.5, 0.25, x, 3.0, 0.85); K.box(M.iron, 0.36, 0.06, 0.36, x, 3.5, 1.05);
    const gl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.42, 0.28), M.lamp.clone()); gl.position.set(x, 3.29, 1.05); garden.add(gl); spots.wallLamps.push(gl);
    K.put(M.iron, new THREE.ConeGeometry(0.26, 0.22, 4), x, 3.64, 1.05, Math.PI / 4);
  }
  // ---------------------------------------------------------------- the glazed oak doors (they open: hinged at the outer edges)
  const doorW = 1.76, doorH = 3.6;
  function door(side) {   // 5 Dec: the Blender glazed leaf (doors.js) in oak, the lit room behind the glass
    const pivot = new THREE.Group(); pivot.position.set(side * doorW, 0.8, 0.72); garden.add(pivot);
    const L = Doors.leaf('glazed', doorW, doorH, { leaf: M.oak, mould: M.oak, glass: Doors.glassPicture(M.roomPlain, doorW, doorH) }, { astragal: side > 0 });
    L.scale.x = -side; pivot.add(L);
    // wreath with a red bow
    spots.wreaths.push({ parent: pivot, x: -side * doorW / 2, y: 2.72, z: 0.1, s: 0.78 });
    return pivot;
  }
  const doors = [door(-1), door(1)];

  // ---------------------------------------------------------------- side houses (5 Dec): one floor, in the main house's yellow stucco and white
  // trim under a snowy slate hip roof. In front a glazed oak door like one leaf of the main entrance, with two windows either side;
  // on the outer end a pair of glazed doors (like the main entrance) behind a little balcony railing.
  function hipRoof(cx, cz, w, d, y0, rh) {
    const hw = w / 2, hd = d / 2, rl = Math.max(0.2, hw - hd);
    const v = [[-hw, y0, hd], [hw, y0, hd], [hw, y0, -hd], [-hw, y0, -hd], [-rl, y0 + rh, 0], [rl, y0 + rh, 0]].map(([x, y, z]) => [x + cx, y, z + cz]);
    const tri = [[0, 1, 5], [0, 5, 4], [1, 2, 5], [2, 3, 4], [2, 4, 5], [3, 0, 4]], pos = [], uv = [];
    for (const t of tri) for (const k of t) { pos.push(...v[k]); uv.push((v[k][0] - cx) / 2.2, (v[k][1] + Math.abs(v[k][2] - cz)) / 2.2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals();
    K.put(M.roof, g);
    K.put(M.snow, new THREE.CylinderGeometry(0.13, 0.13, rl * 2, 8), cx, y0 + rh, cz, 0, 0, Math.PI / 2);
    for (const c of [0, 1, 2, 3]) { const a = new THREE.Vector3(...v[c]), b = new THREE.Vector3(...v[c === 0 || c === 3 ? 4 : 5]);
      const len = a.distanceTo(b), mid = a.clone().add(b).multiplyScalar(0.5), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
      const cg = new THREE.CylinderGeometry(0.11, 0.11, len, 8); cg.applyQuaternion(q); K.put(M.snow, cg, mid.x, mid.y, mid.z); }
    K.box(M.snow, w + 0.1, 0.12, 0.45, cx, y0 - 0.02, cz + hd - 0.2);
  }
  // a glazed oak door leaf (static), hinge side `side`; x is the leaf's centre
  function oakLeaf(F, x, lw, lh, y0, z, astragal) {   // 5 Dec: the Blender glazed leaf in oak
    const L = Doors.leaf('glazed', lw, lh, { leaf: M.oak, mould: M.oak, glass: Doors.glassPicture(M.roomPlain, lw, lh) }, { astragal });
    L.position.set(x - lw / 2, y0, z); F.add(L);
  }
  // 5 Dec: a leaf that opens — the same oak leaf, built in its own group hinged at hingeX (local to face F)
  function oakLeafPivot(F, hingeX, dir, lw, lh, y0, z) {
    const pivot = new THREE.Group(); pivot.position.set(hingeX, 0, z); pivot.userData.dir = dir; F.add(pivot);
    const G = { ry: 0,
      put(mat, geo, x = 0, y = 0, zz = 0) { const m = new THREE.Mesh(geo, mat); m.position.set(x - hingeX, y, zz - z); pivot.add(m); },
      box(mat, w, h, d, x, y, zz) { G.put(mat, new THREE.BoxGeometry(w, h, d), x, y + h / 2, zz); },
      add(mesh) { mesh.position.x -= hingeX; mesh.position.z -= z; pivot.add(mesh); } };
    oakLeaf(G, hingeX + dir * lw / 2, lw, lh, y0, z, dir < 0 && lw < 1.4);
    if (dir < 0) { const L = pivot.children[pivot.children.length - 1]; L.scale.x = -1; L.position.x += lw; }   // hinged on the right: mirrored
    return pivot;
  }
  function doorSurround(F, x, ow, oh, y0) {
    F.box(M.white, ow + 0.5, 0.3, 0.3, x, y0 + oh, 0.12); F.box(M.white, ow + 0.8, 0.12, 0.4, x, y0 + oh + 0.3, 0.14);
    for (const sx of [-1, 1]) F.box(M.white, 0.25, oh, 0.25, x + sx * (ow / 2 + 0.12), y0, 0.1);
  }
  for (const s of [-1, 1]) {
    const cx = s * 23.1, w = 12.4, d = s < 0 ? 10 : 7, h = 5.0, PLW = 0.5;   // 5 Dec: the gym & spa house (west) is 3 m deeper
    K.put(M.step, boxUV(w + 0.3, PLW, d + 0.3, 1), cx, PLW / 2, -d / 2);
    // the walls, 0.3 thick, with the front doorway and the balcony doorway open (5 Dec: you can go in)
    const T = 0.3, slab = (x0, x1, y0, y1, z0, z1) => K.put(M.wall, boxUV(x1 - x0, y1 - y0, z1 - z0, 4), (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    const xl = cx - w / 2, xr = cx + w / 2, xo = cx + s * w / 2, xi = cx - s * w / 2, DH = PLW + 3.3, BH = PLW + 3.2;
    slab(xl, cx - 0.75, PLW, h, -T, 0); slab(cx + 0.75, xr, PLW, h, -T, 0); slab(cx - 0.75, cx + 0.75, DH, h, -T, 0);
    slab(xl, xr, PLW, h, -d, -d + T);
    slab(Math.min(xi, xi + s * T), Math.max(xi, xi + s * T), PLW, h, -d, 0);
    { const a = Math.min(xo, xo - s * T), b = Math.max(xo, xo - s * T);
      slab(a, b, PLW, h, -d, -d / 2 - 1.24); slab(a, b, PLW, h, -d / 2 + 1.24, 0); slab(a, b, BH, h, -d / 2 - 1.24, -d / 2 + 1.24); }
    const Fr = face(cx, 0, 0), Fo = face(cx + s * w / 2, -d / 2, s * Math.PI / 2);
    for (const [F, len] of [[Fr, w], [Fo, d], [face(cx, -d, Math.PI), w], [face(cx - s * w / 2, -d / 2, -s * Math.PI / 2), d]]) {
      for (const x of [-len / 2 + 0.3, len / 2 - 0.3]) F.box(M.white, 0.6, h - PLW, 0.18, x, PLW, 0.09);   // corner pilasters
      F.box(M.white, len + 0.6, 0.4, 0.5, 0, h - 0.4, 0.1); F.box(M.white, len + 0.8, 0.12, 0.7, 0, h - 0.04, 0.1);   // cornice
      for (let x = -len / 2 + 0.2; x <= len / 2 - 0.2; x += 0.42) F.box(M.cream, 0.15, 0.15, 0.1, x, h - 0.58, 0.36);
    }
    hipRoof(cx, -d / 2, w + 1.0, d + 1.0, h + 0.08, 2.6);
    if (s < 0) { const Fb = face(cx, -d, Math.PI); for (const x of [-4.6, -2.4, 2.4, 4.6]) windowAt(x, 1.25, 1.25, 2.35, 0.02, false, false, false, Fb); }   // 5 Dec: windows in its back wall
    // front: the door in the middle, two windows either side, lanterns, a stone step and the wreath
    const frontLeaf = oakLeafPivot(Fr, -0.75, 1, 1.5, 3.3, PLW, -0.06); doorSurround(Fr, 0, 1.5, 3.3, PLW);
    for (const x of [-4.6, -2.4, 2.4, 4.6]) windowAt(cx + x, 1.25, 1.25, 2.35, 0.02, false, true, false);
    spots.wreaths.push({ parent: frontLeaf, x: 0.75, y: PLW + 2.45, z: 0.23, s: 0.72 });   // on the door, so it swings with it
    for (const sx of [-1, 1]) {
      const x = cx + sx * 1.35;
      K.box(M.iron, 0.07, 0.42, 0.2, x, 2.8, 0.12); K.box(M.iron, 0.3, 0.05, 0.3, x, 3.25, 0.3);
      const gl = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.36, 0.24), M.lamp.clone()); gl.position.set(x, 3.06, 0.3); garden.add(gl); spots.wallLamps.push(gl);
      K.put(M.iron, new THREE.ConeGeometry(0.22, 0.2, 4), x, 3.37, 0.3, Math.PI / 4);
    }
    K.box(M.step, 2.6, 0.25, 0.9, cx, 0, 0.45); K.box(M.snow, 2.6, 0.04, 0.3, cx, 0.25, 0.75);
    // the outer end: a pair of glazed doors behind a little balcony railing
    const balcLeaves = [-1, 1].map(sx => oakLeafPivot(Fo, sx * 1.24, -sx, 1.24, 3.2, PLW, -0.06));
    doorSurround(Fo, 0, 2.48, 3.2, PLW);
    Fo.box(M.white, 3.4, 0.14, 0.9, 0, PLW - 0.02, 0.45);                                     // the balcony floor
    for (let i = 0; i <= 10; i++) { const x = -1.6 + i * 0.32; Fo.put(M.white, new THREE.CylinderGeometry(0.045, 0.065, 0.75, 8), x, PLW + 0.5, 0.82); }
    for (const x of [-1.62, 1.62]) Fo.box(M.white, 0.2, 1.0, 0.2, x, PLW, 0.82);
    Fo.box(M.white, 3.5, 0.1, 0.22, 0, PLW + 0.9, 0.82); Fo.box(M.snow, 3.5, 0.05, 0.2, 0, PLW + 1.0, 0.82);
    for (const sx of [-1, 1]) Fo.box(M.white, 0.12, 1.0, 0.9, sx * 1.66, PLW, 0.45);   // its sides
    // walking: the walls are solid, the doorways only while the doors stand open; inside and on the balcony the floor is 0.5 up
    const wd = { x: cx, z: 0, open: 0, target: 0, pivots: [frontLeaf] }, bd = { x: xo, z: -d / 2, open: 0, target: 0, pivots: balcLeaves };
    rect(xl - 0.1, cx - 0.8, -T - 0.25, 0.25); rect(cx + 0.8, xr + 0.1, -T - 0.25, 0.25);
    rect(xl - 0.1, xr + 0.1, -d - 0.4, -d + T + 0.25);
    rect(Math.min(xi - s * 0.4, xi + s * (T + 0.25)), Math.max(xi - s * 0.4, xi + s * (T + 0.25)), -d - 0.1, 0.1);
    { const a = Math.min(xo + s * 0.4, xo - s * (T + 0.25)), b = Math.max(xo + s * 0.4, xo - s * (T + 0.25));
      rect(a, b, -d - 0.1, -d / 2 - 1.3); rect(a, b, -d / 2 + 1.3, 0.1); }
    const gate = (dd, x0, x1, z0, z1) => colliderGate({ get x0() { return dd.open > 0.7 ? 1e9 : x0; }, x1, z0, z1 });
    gate(wd, cx - 0.8, cx + 0.8, -T - 0.25, 0.25);
    gate(bd, Math.min(xo + s * 0.25, xo - s * (T + 0.25)), Math.max(xo + s * 0.25, xo - s * (T + 0.25)), -d / 2 - 1.3, -d / 2 + 1.3);
    { const r0 = xo + s * 0.98, r1 = xo + s * 1.4; rect(Math.min(r0, r1), Math.max(r0, r1), -d / 2 - 1.95, -d / 2 + 1.95);   // the railing
      for (const zz of [-d / 2 - 1.75, -d / 2 + 1.75]) rect(Math.min(xo, r1), Math.max(xo, r1), zz - 0.15, zz + 0.15); }
    spots.wings.push({ cx, s, w, d, h, PLW, T, xo, door: wd, balcony: bd });
  }
  rect(-W / 2 - 0.4, W / 2 + 0.4, -D - 0.4, 0.35);
  rect(-PAV, -2.2, -0.2, 1.0); rect(2.2, PAV, -0.2, 1.0);

  // ---------------------------------------------------------------- terrace: steps, low stone walls with snow, urns, shrubs
  const steps = [];
  for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(boxUV(7.6 - i * 0.4, 0.2 * (i + 1), 0.7, 1), M.step); m.position.set(0, 0.1 * (i + 1), 3.6 - i * 0.7); m.userData.keep = true; garden.add(m); steps.push(m);
    const sn = new THREE.Mesh(new THREE.BoxGeometry(7.6 - i * 0.4, 0.04, 0.2), M.snow); sn.position.set(0, 0.2 * (i + 1) + 0.02, 3.3 - i * 0.7); sn.userData.keep = true; garden.add(sn); }
  for (const s of [-1, 1]) {
    K.put(M.stone, boxUV(9.0, 0.8, 0.7, 1.4), s * 8.4, 0.4, 3.2); K.box(M.snow, 9.1, 0.12, 0.75, s * 8.4, 0.8, 3.2);
    K.put(M.stone, boxUV(0.9, 1.0, 0.9, 1.4), s * 3.95, 0.5, 3.4); K.box(M.snow, 1.0, 0.1, 1.0, s * 3.95, 1.0, 3.4);
    // urn with red flowers on the pier
    spots.urns.push({ x: s * 3.95, y: 1.0, z: 3.4, s: 1.15 });
    // snowy shrubs along the house
    for (let i = 0; i < 7; i++) { const x = s * (6 + i * 1.25); K.put(M.green, new THREE.SphereGeometry(0.55, 10, 8), x, 0.45, 1.6); K.put(M.snow, new THREE.SphereGeometry(0.5, 10, 6, 0, Math.PI * 2, 0, 1.2), x, 0.55, 1.6); }
    rect(s * 8.4 - 4.5, s * 8.4 + 4.5, 2.85, 3.55); circ(s * 3.95, 3.4, 0.6);
  }
  // a wooden kick-sled by the left terrace wall, and a red parasol with snow on the right
  {
    const sx = -6.2, sz = 5.4;
    const px = 9.2, pz = 5.3;   // 5 Dec: a little further from the spruce
    spots.sled = { x: sx, z: sz }; spots.sledHome = { x: sx, z: sz, ry: 0.12 }; spots.parasol = { x: px, z: pz };   // 5 Dec: the Blender kick-sled and parasol set
    // the table and chairs under the parasol can be moved: their colliders come from cafe.js
    try { const sv = JSON.parse(localStorage.getItem('stm-manor-sled') || 'null'); if (sv) Object.assign(spots.sled, sv); } catch (e) {}
    colliderGate({ get x() { return spots.sled.x; }, get z() { return spots.sled.z; }, r: 0.7 });   // 5 Dec: the sled can be pulled about
  }
  // ---------------------------------------------------------------- the lights: one point cloud for every little bulb
  const bulbMat = new THREE.PointsMaterial({ map: starSprite, color: new THREE.Color(1.8, 1.4, 0.8), size: 0.18, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  // 5 Dec: one string of lights per group (each window box, the garland, the balcony wreath), so each can be clicked off and on
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });
  for (const gid of [...new Set(lights.map(p => p.g || 'misc'))]) {
    const pts = lights.filter(p => (p.g || 'misc') === gid);
    const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(pts.flatMap(p => [p[0], p[1], p[2]]), 3));
    const b = new THREE.Points(lg, bulbMat); b.userData.keep = pts.some(p => p[2] > 1.35); garden.add(b);
    const hit = new THREE.Mesh(mergeGeometries(pts.map(p => new THREE.SphereGeometry(0.16, 6, 4).translate(p[0], p[1], p[2]).toNonIndexed())), hitMat); garden.add(hit);
    spots.lightGroups.push({ id: 'g-' + gid, name: gid === 'garland' ? 'the lights in the garland' : gid === 'wreath' ? 'the lights on the balcony wreath' : 'the lights on the window box', points: b, hit });
  }
  // warm light washing up the front, as in the picture
  for (const x of [-9, 0, 9]) {
    const sp = new THREE.SpotLight(0xffd29a, 38, 30, 0.7, 0.9, 1.6); sp.position.set(x, 0.4, 9); sp.target.position.set(x, 6, 0); garden.add(sp, sp.target);
  }
  K.done('house');
  // 7 Dec: a dark wood deck round the back and the sides of the house, and the kitchen's glazed garden doors onto it
  { const DW = 2.4, DY = 0.15, put = (x0, x1, z0, z1) => { const mt = Deck.deckMat((x1 - x0) / 2.2, (z1 - z0) / 2.2), m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, DY, z1 - z0), mt); m.position.set((x0 + x1) / 2, DY / 2, (z0 + z1) / 2); garden.add(m);
      const e = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0 + 0.04, 0.03, z1 - z0 + 0.04), M.snow); e.position.copy(m.position); e.position.y = 0.01; garden.add(e); };
    put(-W / 2 - DW, W / 2 + DW, -D - DW, -D - 0.2);            // along the back
    for (const s of [-1, 1]) put(s < 0 ? -W / 2 - DW : W / 2 + 0.2, s < 0 ? -W / 2 - 0.2 : W / 2 + DW, -D - 0.2, -0.6);   // and down both sides
    const Fb = face(0, -D, Math.PI), X = 11.7, ow = 1.6, oh = 2.9, y0 = PL;   // local x 11.7 on the back face is world x -11.7, behind the kitchen
    Fb.box(M.white, ow + 0.5, oh + 0.35, 0.12, X, y0 - 0.1, 0.02); Fb.box(M.white, ow + 0.8, 0.2, 0.3, X, y0 + oh + 0.25, 0.07);
    const room = new THREE.Mesh(new THREE.PlaneGeometry(ow, oh), M.roomPlain); room.position.set(X, y0 + oh / 2, 0.1); Fb.add(room);
    for (const sx of [-1, 0, 1]) Fb.box(M.white, 0.08, oh, 0.08, X + sx * (ow / 2 - 0.04), y0, 0.13);
    for (let k = 0; k <= 6; k++) Fb.box(M.white, ow, 0.06, 0.07, X, y0 + k * (oh - 0.06) / 6, 0.13);
    Fb.box(M.brass, 0.05, 0.16, 0.1, X - 0.12, y0 + 1.25, 0.2); Fb.box(M.brass, 0.05, 0.16, 0.1, X + 0.12, y0 + 1.25, 0.2);
    for (let k = 0; k < 3; k++) Fb.box(M.step, ow + 0.6, (y0 - DY) / 3, 0.38 * (3 - k), X, DY + k * (y0 - DY) / 3, 0.19 * (3 - k) + 0.02);   // steps down to the deck
    const zb = -D - DW + 0.06, xs0 = -W / 2 - DW + 0.06, xs1 = W / 2 + DW - 0.06, seg = (a, b, c, d) => { Deck.railing(garden, a, b, c, d, DY); rect(Math.min(a, c) - 0.05, Math.max(a, c) + 0.05, Math.min(b, d) - 0.05, Math.max(b, d) + 0.05); };
    seg(xs0, zb, -1.6, zb); seg(1.6, zb, xs1, zb);                         // the railing round the deck, open in the middle at the back
    seg(xs0, zb, xs0, -2.2); seg(xs1, zb, xs1, -2.2);                     // and down the sides, open at the front corners
    spots.kitchenDoor = { x: -X, z: -D };
  }
  return { doors, steps, spots };
}
