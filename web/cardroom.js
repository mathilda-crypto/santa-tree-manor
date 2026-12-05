// The Christmas card room behind the left double door under the balcony (4 Dec). After Mathilda's back-left study
// (cream plaster, panelled dado, walnut, olive, brass, a burgundy rug) with her rustic trestle table and three flower
// canvases (st/hall/cards/*.glb). At the table the visitor makes a Christmas card: a picture, a greeting, a message.
// The card can be hung on the card line along the back wall (remembered on this device) or downloaded as a picture.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from './lib/meshopt_decoder_reference.js';
import * as Lights from './lights.js';

const DOOR_X = -4.69, R = { x0: -8.9, x1: -1.45, front: -10.3, back: -14.2, h: 2.9 };
const TABLE = { x: -5.2, z: -12.55, hx: 1.93, hz: 0.64 };
const PICS = [
  ['pink', 'Pink blossoms', 'st/hall/cards/pink.webp'], ['daisies', 'White daisies', 'st/hall/cards/daisies.webp'], ['pastel', 'Pastel flowers', 'st/hall/cards/pastel.webp'],
  ['anemones', 'Anemones', 'st/hall/stones/anemones.webp'], ['birch', 'Birch woods', 'st/hall/paint/birch-bare.webp'], ['candle', 'Christmas Eve candle', 'st/hall/paint/candle-bare.webp'],
  ['harbour', 'Christmas at the harbour', 'st/hall/paint/harbour-bare.webp'], ['lucia', 'Lucia before dawn', 'st/hall/paint/lucia-bare.webp'], ['ornaments', 'Ornament party', 'st/hall/paint/ornaments-bare.webp'],
  ['ember', 'Christmas star', 'st/hall/paint/ember-bare.webp'], ['boathouse', 'Christmas Eve at the boathouse', 'st/hall/paint/boathouse-bare.webp'], ['paperstars', 'Paper stars in the kitchen', 'st/hall/paint/paperstars-bare.webp']
];
const GREETINGS = ['God Jul', 'Merry Christmas', 'Happy Holidays', 'Season’s Greetings', 'Joyeux Noël', 'Frohe Weihnachten', 'Feliz Navidad', 'Hyvää Joulua'];
const PAPERS = { cream: ['#f6efe1', '#3a2c22', '#9b1c2a'], red: ['#8e1b26', '#fbefe0', '#f3d28a'], green: ['#1f3d2c', '#f7efdf', '#e6c27a'], night: ['#16213f', '#eef2ff', '#e8c88a'] };
const KEY = 'stm-manor-cards';
const PRESET = [
  { pic: 'pink', greet: 'God Jul', msg: '', to: '', from: '', paper: 'cream' }, { pic: 'birch', greet: 'Merry Christmas', msg: '', to: '', from: '', paper: 'red' },
  { pic: 'daisies', greet: 'Season’s Greetings', msg: '', to: '', from: '', paper: 'green' }, { pic: 'lucia', greet: 'God Jul', msg: '', to: '', from: '', paper: 'night' },
  { pic: 'harbour', greet: 'Happy Holidays', msg: '', to: '', from: '', paper: 'cream' }, { pic: 'pastel', greet: 'Joyeux Noël', msg: '', to: '', from: '', paper: 'red' }
];
let app = null, door = null, room = null, tableHit = null, lineGroup = null, ui = null, imgs = new Map(), t = 0;

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; return tx;
}
const loadImg = (k) => {
  if (!imgs.has(k)) { const p = PICS.find(x => x[0] === k) || PICS[0]; const im = new Image(); const pr = new Promise(r => { im.onload = () => r(im); im.onerror = () => r(null); }); im.src = p[2]; imgs.set(k, pr); }
  return imgs.get(k);
};
// draw a card (portrait 5 × 7) onto a 2D context
function drawCard(g, W, H, c, im) {
  const [bg, ink, accent] = PAPERS[c.paper] || PAPERS.cream;
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  const m = W * 0.08, pw = W - 2 * m, ph = H * 0.56;
  g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(m + 3, m + 4, pw, ph);
  if (im) {   // cover-crop the picture into its window
    const r = Math.max(pw / im.width, ph / im.height), sw = pw / r, sh = ph / r;
    g.drawImage(im, (im.width - sw) / 2, (im.height - sh) / 2, sw, sh, m, m, pw, ph);
  } else { g.fillStyle = '#c9b89c'; g.fillRect(m, m, pw, ph); }
  g.strokeStyle = accent; g.lineWidth = Math.max(2, W * 0.008); g.strokeRect(m - W * 0.015, m - W * 0.015, pw + W * 0.03, ph + W * 0.03);
  g.fillStyle = accent; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  let fs = W * 0.11; g.font = `italic 600 ${fs}px Georgia, serif`;
  while (g.measureText(c.greet).width > pw && fs > 10) { fs *= 0.92; g.font = `italic 600 ${fs}px Georgia, serif`; }
  const gy = m + ph + H * 0.1; g.fillText(c.greet, W / 2, gy);
  // a small star either side of a line
  g.strokeStyle = accent; g.lineWidth = 1.5; g.beginPath(); g.moveTo(W * 0.3, gy + H * 0.03); g.lineTo(W * 0.7, gy + H * 0.03); g.stroke();
  g.fillStyle = ink; let y = gy + H * 0.075;
  const lines = [];
  if (c.to) lines.push(['Dear ' + c.to + ',', 'italic']);
  if (c.msg) {       // wrap the message
    g.font = `${W * 0.045}px Georgia, serif`;
    for (const para of c.msg.split('\n')) { let line = ''; for (const w of para.split(' ')) { const tryL = line ? line + ' ' + w : w; if (g.measureText(tryL).width > pw * 0.92 && line) { lines.push([line, '']); line = w; } else line = tryL; } lines.push([line, '']); }
  }
  if (c.from) lines.push(['– ' + c.from, 'italic']);
  for (const [txt, st] of lines.slice(0, 6)) { g.font = `${st} ${W * 0.045}px Georgia, serif`; g.fillText(txt, W / 2, y); y += W * 0.058; }
}
async function cardTexture(c, W = 300, H = 420) {
  const im = await loadImg(c.pic);
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; drawCard(cv.getContext('2d'), W, H, c, im);
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; return tx;
}
const saved = () => { try { const v = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(v) ? v : []; } catch (e) { return []; } };

export function hallReady(a) {
  app = a; door = a.door;
  room = new THREE.Group(); room.visible = false; a.scene.add(room);
  const W = R.x1 - R.x0, D = R.front - R.back, cx = (R.x0 + R.x1) / 2, cz = (R.front + R.back) / 2;
  // wallpaper: cream with a small Swedish sprig pattern; a panelled dado below
  const paper = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#f3ecdd'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      const x = i * 64 + (j % 2) * 32 + 16, y = j * 64 + 20;
      g.strokeStyle = 'rgba(110,130,95,.55)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y + 18); g.quadraticCurveTo(x + 2, y + 6, x, y - 6); g.stroke();
      g.fillStyle = 'rgba(120,140,100,.55)'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(x + s * 6, y + 4, 6, 3, s * 0.6, 0, 7); g.fill(); }
      g.fillStyle = 'rgba(170,60,60,.6)'; g.beginPath(); g.arc(x, y - 8, 3, 0, 7); g.fill();
    }
  });
  paper.wrapS = paper.wrapT = THREE.RepeatWrapping;
  const wallMat = (w, h) => { const tx = paper.clone(); tx.needsUpdate = true; tx.repeat.set(w / 0.9, h / 0.9); return new THREE.MeshStandardMaterial({ map: tx, roughness: 0.9, emissive: 0x15120d }); };
  const dado = new THREE.MeshStandardMaterial({ color: 0xe0d8c6, roughness: 0.7, emissive: 0x13110d });
  const trim = new THREE.MeshStandardMaterial({ color: 0xf6f1e4, roughness: 0.6, emissive: 0x161410 });
  const walnut = new THREE.MeshStandardMaterial({ color: 0x69452f, roughness: 0.55, emissive: 0x140b05, envMap: a.env, envMapIntensity: 0.4 });
  const brass = new THREE.MeshStandardMaterial({ color: 0xc99a52, metalness: 0.85, roughness: 0.3, emissive: 0x2a1a08, envMap: a.env });
  const add = (geo, mat, x, y, z, ry = 0, rx = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); room.add(m); return m; };
  const box = (w, h, d, mat, x, y, z, ry = 0) => add(new THREE.BoxGeometry(w, h, d), mat, x, y, z, ry);
  const plane = (w, h, mat, x, y, z, ry = 0, rx = 0) => add(new THREE.PlaneGeometry(w, h), mat, x, y, z, ry, rx);
  // walls (back, left, right, inside of the front round the doorway), each with dado panelling, rail and skirting
  const walls = [[W, cx, cz, R.back, 0, 'z'], [D, R.x0, cz, null, Math.PI / 2, 'x'], [D, R.x1, cz, null, -Math.PI / 2, 'x']];
  for (const [len, px, pz, bz, ry, ax] of walls) {
    const x = ax === 'z' ? px : px, z = ax === 'z' ? bz : pz;
    plane(len, R.h - 0.95, wallMat(len, R.h - 0.95), x, 0.95 + (R.h - 0.95) / 2, z, ry);
    const n = new THREE.Vector3(0, 0, 1).applyAxisAngle(new THREE.Vector3(0, 1, 0), ry);
    plane(len, 0.95, dado, x + n.x * 0.001, 0.475, z + n.z * 0.001, ry);
    box(len, 0.06, 0.05, trim, x + n.x * 0.025, 0.95, z + n.z * 0.025, ry);
    box(len, 0.14, 0.03, trim, x + n.x * 0.015, 0.07, z + n.z * 0.015, ry);
    box(len, 0.12, 0.08, trim, x + n.x * 0.04, R.h - 0.06, z + n.z * 0.04, ry);
    // dado panels
    const np = Math.max(1, Math.round(len / 1.1));
    for (let i = 0; i < np; i++) {
      const u = -len / 2 + (i + 0.5) * len / np, pw = len / np - 0.24;
      const ox = ax === 'z' ? u : 0, oz = ax === 'z' ? 0 : (ry > 0 ? -u : u);
      for (const [w2, h2, yy] of [[pw, 0.04, 0.82], [pw, 0.04, 0.24]]) box(w2, h2, 0.02, trim, x + ox + n.x * 0.012, yy, z + oz + n.z * 0.012, ry);
      for (const s of [-1, 1]) { const ux = u + s * pw / 2; box(0.04, 0.62, 0.02, trim, x + (ax === 'z' ? ux : 0) + n.x * 0.012, 0.53, z + (ax === 'z' ? 0 : (ry > 0 ? -ux : ux)) + n.z * 0.012, ry); }
    }
  }
  const fw = (w, xm) => { plane(w, R.h - 0.95, wallMat(w, R.h - 0.95), xm, 0.95 + (R.h - 0.95) / 2, R.front, Math.PI); plane(w, 0.95, dado, xm, 0.475, R.front - 0.001, Math.PI); box(w, 0.06, 0.05, trim, xm, 0.95, R.front - 0.025); };
  fw(-5.87 - R.x0, (R.x0 - 5.87) / 2); fw(R.x1 + 3.51, (R.x1 - 3.51) / 2);
  plane(2.36, R.h - 2.8, wallMat(2.36, 0.1), DOOR_X, (R.h + 2.8) / 2, R.front, Math.PI);
  // floor: warm oak boards, with a burgundy rug and a gold border under the table
  const boards = canvasTex(256, 256, (g, w, h) => { for (let i = 0; i < 8; i++) { const v = 150 + ((i * 37) % 5) * 9; g.fillStyle = `rgb(${v},${v - 38},${v - 80})`; g.fillRect(i * 32, 0, 32, h); g.fillStyle = 'rgba(60,35,15,.35)'; g.fillRect(i * 32, 0, 1.5, h); g.fillRect(i * 32, ((i * 71) % 200), 32, 1.5); } });
  boards.wrapS = boards.wrapT = THREE.RepeatWrapping; boards.repeat.set(W / 1.6, D / 1.6);
  plane(W, D, new THREE.MeshStandardMaterial({ map: boards, roughness: 0.6, emissive: 0x1a120a }), cx, 0.002, cz, 0, -Math.PI / 2);
  const rug = canvasTex(256, 160, (g, w, h) => { g.fillStyle = '#672f37'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c29d73'; g.lineWidth = 5; g.strokeRect(12, 12, w - 24, h - 24); g.lineWidth = 2; g.strokeRect(22, 22, w - 44, h - 44);
    for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(194,157,115,.35)'; g.beginPath(); const x = 45 + i * 33; g.moveTo(x, h / 2 - 14); g.lineTo(x + 10, h / 2); g.lineTo(x, h / 2 + 14); g.lineTo(x - 10, h / 2); g.fill(); } });
  plane(5.3, 3.0, new THREE.MeshStandardMaterial({ map: rug, roughness: 0.95, emissive: 0x1a0a0c }), TABLE.x, 0.006, TABLE.z + 0.1, 0, -Math.PI / 2);
  plane(W, D, new THREE.MeshStandardMaterial({ color: 0xf2ede0, roughness: 0.9, emissive: 0x100e0b }), cx, R.h, cz, 0, Math.PI / 2);

  // the trestle table and the three flower canvases
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  // the models are kept as base64 in .json files (the host serves .json, not .glb)
  const glb = (file, fn) => fetch('st/hall/cards/' + file + '.json').then(r => r.json()).then(j => {
    const bin = atob(j.glb), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    loader.parse(u8.buffer, 'st/hall/cards/', g => { g.scene.traverse(o => { if (o.isMesh && o.material) { o.material.envMap = a.env; o.material.envMapIntensity = 0.5; } }); fn(g.scene); room.add(g.scene); });
  }).catch(e => console.warn('card room model', file, e));
  glb('Rustic-Trestle-Table', s => s.position.set(TABLE.x, 0, TABLE.z));
  [['Pink-Blossoms', -11.15], ['White-Daisies', -12.3], ['Tall-Pastel-Floral', -13.45]].forEach(([f, z]) => glb(f, s => { s.position.set(R.x1 - 0.12, 0, z); s.rotation.y = -Math.PI / 2; s.scale.setScalar(1.15); }));

  // on the table: card blanks, envelopes, ribbon spools, a pen pot, scissors, an ink pot, a brass lamp
  const top = 0.785, mat = (c, r = 0.7) => new THREE.MeshStandardMaterial({ color: c, roughness: r, emissive: new THREE.Color(c).multiplyScalar(0.12) });
  const cream = mat(0xf6efe1, 0.85), red = mat(0x9b1c2a, 0.6), green = mat(0x1f4a33, 0.6), gold = brass, kraft = mat(0xc49a6c, 0.9);
  for (let i = 0; i < 9; i++) box(0.34, 0.006, 0.48, i % 3 === 0 ? red : i % 3 === 1 ? cream : green, TABLE.x - 1.35 + (i % 3) * 0.02, top + 0.004 + i * 0.006, TABLE.z - 0.1 + (i % 2) * 0.01, 0.05 * (i % 3 - 1));
  for (let i = 0; i < 6; i++) box(0.4, 0.008, 0.28, kraft, TABLE.x + 1.3, top + 0.005 + i * 0.008, TABLE.z - 0.25, 0.12 - i * 0.04);
  for (const [c, x, z] of [[red, 0.75, 0.2], [green, 0.95, 0.25], [gold, 1.12, 0.18]]) { add(new THREE.CylinderGeometry(0.06, 0.06, 0.05, 20), c, TABLE.x + x, top + 0.03, TABLE.z + z, 0, Math.PI / 2); add(new THREE.CylinderGeometry(0.02, 0.02, 0.055, 10), kraft, TABLE.x + x, top + 0.03, TABLE.z + z, 0, Math.PI / 2); }
  const pot = add(new THREE.CylinderGeometry(0.045, 0.04, 0.12, 16), walnut, TABLE.x - 0.7, top + 0.06, TABLE.z - 0.35);
  for (let i = 0; i < 5; i++) add(new THREE.CylinderGeometry(0.006, 0.006, 0.18, 6), [red, green, gold, walnut, cream][i], pot.position.x + Math.cos(i) * 0.02, top + 0.17, pot.position.z + Math.sin(i) * 0.02, 0, (i - 2) * 0.08, (i - 2) * 0.1);
  box(0.06, 0.045, 0.06, mat(0x1c2236, 0.2), TABLE.x - 0.5, top + 0.022, TABLE.z - 0.38);
  for (const s of [-1, 1]) box(0.16, 0.004, 0.018, mat(0xb9bcc2, 0.25), TABLE.x + 0.35 + s * 0.02, top + 0.004, TABLE.z + 0.32, 0.6 * s);
  // three finished cards standing as little tents on the table
  const tents = [[PRESET[0], -0.25, 0.25, 0.3], [PRESET[1], 0.1, 0.32, -0.15], [PRESET[3], 0.45, 0.2, 0.2]];
  for (const [c, dx, dz, r] of tents) cardTexture(c, 240, 336).then(tx => {
    const g = new THREE.Group(); g.position.set(TABLE.x + dx, top, TABLE.z + dz); g.rotation.y = r; room.add(g);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.21), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.8, emissive: 0xffffff, emissiveMap: tx, emissiveIntensity: 0.25, side: THREE.DoubleSide }));
    f.position.set(0, 0.1, 0.03); f.rotation.x = -0.28; g.add(f);
    const b = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.21), cream); b.position.set(0, 0.1, -0.03); b.rotation.x = 0.28; g.add(b);
  });
  // a brass lamp on the table, and the pendant over it
  box(0.18, 0.03, 0.18, brass, TABLE.x + 1.6, top + 0.015, TABLE.z + 0.35); add(new THREE.CylinderGeometry(0.012, 0.012, 0.36, 8), brass, TABLE.x + 1.6, top + 0.2, TABLE.z + 0.35);
  const tshade = add(new THREE.CylinderGeometry(0.09, 0.16, 0.14, 20, 1, true), new THREE.MeshStandardMaterial({ color: 0x4f5a3a, roughness: 0.6, side: THREE.DoubleSide, emissive: 0xffc77a, emissiveIntensity: 0.15 }), TABLE.x + 1.6, top + 0.4, TABLE.z + 0.35);
  const tlight = new THREE.PointLight(0xffd29a, 1.2, 3, 1.6); tlight.position.set(TABLE.x + 1.6, top + 0.3, TABLE.z + 0.35); room.add(tlight);
  add(new THREE.CylinderGeometry(0.004, 0.004, 0.7, 6), brass, TABLE.x, R.h - 0.35, TABLE.z);
  const shade = add(new THREE.CylinderGeometry(0.16, 0.42, 0.3, 28, 1, true), new THREE.MeshStandardMaterial({ color: 0xf3dcae, roughness: 0.8, side: THREE.DoubleSide, emissive: 0xffc77a, emissiveIntensity: 0.3 }), TABLE.x, R.h - 0.85, TABLE.z);
  const bulb = add(new THREE.SphereGeometry(0.07, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.4, 1.2, 0.9) }), TABLE.x, R.h - 0.92, TABLE.z);
  const lamp = new THREE.PointLight(0xffd29a, 3.2, 9, 1.4); lamp.position.set(TABLE.x, R.h - 1.0, TABLE.z); room.add(lamp);
  const fill = new THREE.PointLight(0xfff0d8, 1.4, 8, 1.6); fill.position.set(cx, 2.4, R.front - 0.8); room.add(fill);
  const fill2 = new THREE.PointLight(0xfff0d8, 1.0, 7, 1.6); fill2.position.set(R.x1 - 1.2, 2.2, cz); room.add(fill2);
  // switches: the pendant over the table (with the room's soft fill light) and the little table lamp
  Lights.register({ id: 'cardPendant', name: 'the lamp over the table', scene: 'boutique', meshes: [shade, bulb], set: on => { lamp.intensity = on ? 3.2 : 0; fill.intensity = on ? 1.4 : 0.35; fill2.intensity = on ? 1.0 : 0.25; shade.material.emissiveIntensity = on ? 0.3 : 0; bulb.visible = on; } });
  Lights.register({ id: 'cardTableLamp', name: 'the table lamp', scene: 'boutique', meshes: [tshade], set: on => { tlight.intensity = on ? 1.2 : 0; tshade.material.emissiveIntensity = on ? 0.15 : 0; } });

  // three Gustavian chairs behind the table, facing the door
  const grey = mat(0xd9d6cf, 0.6), check = canvasTex(64, 64, (g) => { g.fillStyle = '#f4f1ea'; g.fillRect(0, 0, 64, 64); g.fillStyle = 'rgba(70,100,150,.75)'; for (let i = 0; i < 4; i++) { g.fillRect(i * 16, 0, 8, 64); g.fillRect(0, i * 16, 64, 8); } });
  check.wrapS = check.wrapT = THREE.RepeatWrapping; check.repeat.set(2, 2);
  const seatMat = new THREE.MeshStandardMaterial({ map: check, roughness: 0.9, emissive: 0x1a1a1a });
  for (const dx of [-1.2, 0, 1.2]) {
    const g = new THREE.Group(); g.position.set(TABLE.x + dx, 0, TABLE.z - 1.0); room.add(g);
    for (const [lx, lz] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, 0.46, 8), grey); l.position.set(lx, 0.23, lz); g.add(l); }
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.06, 0.46), seatMat); s.position.set(0, 0.48, 0); g.add(s);
    for (const lx of [-0.21, 0.21]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.55, 0.04), grey); p.position.set(lx, 0.78, -0.21); g.add(p); }
    const tb = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.07, 0.04), grey); tb.position.set(0, 1.06, -0.21); g.add(tb);
    for (let i = 0; i < 5; i++) { const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.46, 6), grey); sp.position.set(-0.16 + i * 0.08, 0.78, -0.21); g.add(sp); }
  }
  // a walnut bookcase on the left wall: card stock, rolls of paper, ribbon boxes
  const bx = R.x0 + 0.25, bz = cz;
  box(0.45, 2.3, 1.8, walnut, bx, 1.15, bz); box(0.02, 2.2, 1.7, mat(0x3d2819), bx + 0.22, 1.15, bz);
  for (const y of [0.35, 0.85, 1.35, 1.85]) {
    box(0.42, 0.03, 1.72, walnut, bx + 0.02, y, bz);
    for (let i = 0; i < 7; i++) {
      const z = bz - 0.75 + i * 0.24, kind = (i + Math.round(y * 3)) % 3;
      if (kind === 0) add(new THREE.CylinderGeometry(0.05, 0.05, 0.36, 14), [red, green, gold, cream][i % 4], bx + 0.05, y + 0.07, z, 0, 0, Math.PI / 2);
      else if (kind === 1) box(0.3, 0.12, 0.2, [kraft, cream, red][i % 3], bx + 0.04, y + 0.075, z);
      else for (let k = 0; k < 4; k++) box(0.28, 0.24 - k * 0.02, 0.012, [cream, red, green, kraft][k], bx + 0.04, y + 0.13, z - 0.05 + k * 0.025);
    }
  }
  box(0.5, 0.05, 1.86, walnut, bx, 2.32, bz);

  // the card line along the back wall: two strands of twine with a pine garland above, cards held by little pegs
  lineGroup = new THREE.Group(); room.add(lineGroup);
  const twine = mat(0xb89a6c, 0.9);
  for (const y of [2.05, 1.6]) {
    const pts = []; for (let i = 0; i <= 24; i++) { const u = i / 24; pts.push(new THREE.Vector3(R.x0 + 0.8 + u * (W - 1.6), y - Math.sin(u * Math.PI) * 0.12, R.back + 0.08)); }
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.004, 4), twine, 0, 0, 0);
  }
  { const pts = []; for (let i = 0; i <= 30; i++) { const u = i / 30; pts.push(new THREE.Vector3(R.x0 + 0.3 + u * (W - 0.6), 2.55 - Math.abs(Math.sin(u * Math.PI * 3)) * 0.16, R.back + 0.1)); }
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 90, 0.05, 6), mat(0x27472f, 0.95), 0, 0, 0);
    for (let i = 0; i < 40; i++) { const p = pts[(i * 3) % pts.length]; add(new THREE.SphereGeometry(0.018, 6, 4), i % 3 ? red : gold, p.x + (i % 5 - 2) * 0.03, p.y + 0.03, p.z + 0.05); } }
  // hit area over the table
  tableHit = new THREE.Mesh(new THREE.BoxGeometry(TABLE.hx * 2, 0.5, TABLE.hz * 2), new THREE.MeshBasicMaterial({ visible: false })); tableHit.position.set(TABLE.x, top + 0.1, TABLE.z); room.add(tableHit);
  hangAll();
}

// the card line: preset cards and the visitor's own, in slots along the two strands
const SLOTS = 18;
function slotPos(i) {
  const row = i % 2, k = Math.floor(i / 2), n = 9, W = R.x1 - R.x0, u = (k + 0.5) / n;
  const x = R.x0 + 0.8 + u * (W - 1.6), y = (row ? 1.6 : 2.05) - Math.sin(u * Math.PI) * 0.12;
  return new THREE.Vector3(x, y, R.back + 0.085);
}
async function hangAll() {
  while (lineGroup.children.length > 2) { const o = lineGroup.children.pop(); o.traverse(m => { if (m.material && m.material.map) m.material.map.dispose(); }); }
  const own = saved(), list = [];
  for (let i = 0; i < SLOTS; i++) list.push(null);
  own.slice(-12).forEach((c, i) => { list[i] = c; });
  let p = 0; for (let i = 0; i < SLOTS && p < PRESET.length; i++) if (!list[i] && i % 3 !== 2) list[i] = PRESET[p++];
  const peg = new THREE.MeshStandardMaterial({ color: 0xd8c3a0, roughness: 0.8 });
  for (let i = 0; i < SLOTS; i++) {
    const c = list[i]; if (!c) continue;
    const tx = await cardTexture(c, 200, 280), pos = slotPos(i);
    const g = new THREE.Group(); g.position.copy(pos); g.rotation.z = Math.sin(i * 2.3) * 0.06; lineGroup.add(g);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.28), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.85, emissive: 0xffffff, emissiveMap: tx, emissiveIntensity: 0.3 }));
    m.position.set(0, -0.15, 0); g.add(m);
    const pg = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.06, 0.012), peg); pg.position.set(0, -0.015, 0.008); g.add(pg);
  }
}

// ---------------------------------------------------------------- the card maker
const CSS = `
.cm-wrap{position:fixed;inset:0;z-index:7;display:flex;align-items:center;justify-content:center;background:rgba(20,14,8,.55);padding:14px}
.cm{background:#f6efe1;color:#33281f;border:1px solid #c9b48f;border-radius:14px;box-shadow:0 16px 50px #000a;width:min(880px,100%);max-height:calc(100vh - 28px);overflow:auto;display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:18px;padding:18px 20px}
.cm h2{grid-column:1/-1;margin:0;font:italic 600 26px Georgia,serif;display:flex;justify-content:space-between;align-items:center}
.cm h2 button{min-height:38px;min-width:38px;padding:0;font-size:20px}
.cm label{display:block;font:600 12px "Avenir Next",system-ui,sans-serif;letter-spacing:.04em;margin:10px 0 5px;color:#6b5a48;text-transform:uppercase}
.cm .pics{display:grid;grid-template-columns:repeat(6,1fr);gap:6px}
.cm .pics button{min-height:0;aspect-ratio:3/4;padding:0;border-radius:6px;border:2px solid transparent;background:#ddd center/cover no-repeat}
.cm .pics button[aria-pressed=true]{border-color:#9b1c2a;box-shadow:0 0 0 2px #f3d28a}
.cm .papers{display:flex;gap:8px}.cm .papers button{width:44px;min-height:36px;border-radius:18px;border:2px solid #b8a68a;padding:0}
.cm .papers button[aria-pressed=true]{outline:3px solid #9b1c2a;outline-offset:1px}
.cm input,.cm select,.cm textarea{width:100%;font:15px Georgia,serif;padding:8px 10px;border:1px solid #b8a68a;border-radius:8px;background:#fffdf8;color:#33281f}
.cm textarea{resize:vertical;min-height:70px}
.cm .row{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.cm canvas{width:100%;height:auto;border-radius:6px;box-shadow:0 6px 20px rgba(0,0,0,.35);display:block}
.cm .acts{display:flex;flex-direction:column;gap:8px;margin-top:12px}
.cm .acts button{min-height:44px}.cm .acts .primary{background:#9b1c2a;color:#fff;border-color:#7a1420}
@media(max-width:720px){.cm{grid-template-columns:1fr}.cm .pics{grid-template-columns:repeat(4,1fr)}}`;
export function openMaker() {
  if (ui) return;
  if (!document.getElementById('cmCss')) { const st = document.createElement('style'); st.id = 'cmCss'; st.textContent = CSS; document.head.appendChild(st); }
  const c = { pic: 'pink', greet: 'God Jul', msg: '', to: '', from: '', paper: 'cream' };
  ui = document.createElement('div'); ui.className = 'cm-wrap';
  ui.innerHTML = `<div class="cm" role="dialog" aria-label="Make a Christmas card">
    <h2>Make a Christmas card <button type="button" class="cm-x" aria-label="Close">×</button></h2>
    <div>
      <label>Picture</label><div class="pics">${PICS.map(([k, n, s]) => `<button type="button" data-k="${k}" title="${n}" aria-label="${n}" style="background-image:url(${s})"></button>`).join('')}</div>
      <label for="cmGreet">Greeting</label><select id="cmGreet">${GREETINGS.map(g => `<option>${g}</option>`).join('')}</select>
      <div class="row"><div><label for="cmTo">To</label><input id="cmTo" maxlength="40" placeholder="Name"></div><div><label for="cmFrom">From</label><input id="cmFrom" maxlength="40" placeholder="Your name"></div></div>
      <label for="cmMsg">Message</label><textarea id="cmMsg" maxlength="220" placeholder="Wishing you a calm and happy Christmas…"></textarea>
      <label>Paper</label><div class="papers">${Object.entries(PAPERS).map(([k, v]) => `<button type="button" data-p="${k}" aria-label="${k} paper" style="background:${v[0]}"></button>`).join('')}</div>
    </div>
    <div><canvas width="600" height="840" aria-label="Your card"></canvas>
      <div class="acts"><button type="button" class="primary cm-hang">Hang it on the card line</button><button type="button" class="cm-dl">Download the card</button></div></div>
  </div>`;
  document.body.appendChild(ui);
  app.onModal && app.onModal(true);
  const cv = ui.querySelector('canvas'), $ = s => ui.querySelector(s);
  const draw = async () => { const im = await loadImg(c.pic); drawCard(cv.getContext('2d'), cv.width, cv.height, c, im);
    ui.querySelectorAll('.pics button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.k === c.pic)));
    ui.querySelectorAll('.papers button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.p === c.paper))); };
  const close = () => { ui.remove(); ui = null; app.onModal && app.onModal(false); };
  ui.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') close(); });
  ui.addEventListener('keyup', e => e.stopPropagation());
  ui.addEventListener('click', e => { if (e.target === ui) close(); });
  $('.cm-x').onclick = close;
  $('.pics').onclick = e => { const b = e.target.closest('button'); if (b) { c.pic = b.dataset.k; draw(); } };
  $('.papers').onclick = e => { const b = e.target.closest('button'); if (b) { c.paper = b.dataset.p; draw(); } };
  $('#cmGreet').onchange = e => { c.greet = e.target.value; draw(); };
  for (const [id, k] of [['#cmTo', 'to'], ['#cmFrom', 'from'], ['#cmMsg', 'msg']]) $(id).oninput = e => { c[k] = e.target.value; draw(); };
  $('.cm-hang').onclick = () => {
    const list = saved(); list.push({ ...c }); try { localStorage.setItem(KEY, JSON.stringify(list.slice(-12))); } catch (e) {}
    hangAll(); close(); app.setHint && app.setHint('Your card hangs on the card line. Make another at the table.');
  };
  $('.cm-dl').onclick = () => cv.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'christmas-card.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }, 'image/png');
  draw(); $('#cmTo').focus();
}

// where the visitor may stand
export function allows(x, z) {
  if (!door) return null;
  if (z > -9.2 || x < R.x0 - 0.2 || x > R.x1 + 0.2) return null;
  const inDoor = x > -5.68 && x < -3.7;
  if (z > -10.0) return door.open >= 0.6 && inDoor ? true : null;
  if (door.open < 0.6) return false;
  if (z > R.front) return inDoor;
  if (x < R.x0 + 0.75 || x > R.x1 - 0.7 || z < R.back + 0.3 || z > R.front - 0.05) return false;
  if (Math.abs(x - TABLE.x) < TABLE.hx + 0.2 && Math.abs(z - TABLE.z) < TABLE.hz + 0.2) return false;
  if (Math.abs(x - TABLE.x) < 1.9 && z < TABLE.z - 0.7 && z > TABLE.z - 1.35) return false;     // the chairs
  return true;
}
export function inside(x, z) { return !!door && x > R.x0 && x < R.x1 && z < R.front + 0.05 && z > R.back; }
export function nearTable(x, z) { return !!door && door.open > 0.6 && Math.abs(x - TABLE.x) < TABLE.hx + 1.1 && Math.abs(z - TABLE.z) < TABLE.hz + 1.1; }
export function busy() { return !!ui; }
export function handleClick(ray) {
  if (!door || door.open < 0.6 || !tableHit) return false;
  const h = ray.intersectObject(tableHit, false)[0];
  if (!h || h.distance > 5) return false;
  openMaker(); return true;
}
export function tick(dt) { if (!room) return; t += dt; room.visible = !!door && door.open > 0.01; }
