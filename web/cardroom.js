// The studio behind the left double door under the balcony (5 Dec; before, the Christmas card room of 4 Dec). After
// Mathilda's two pictures: cream plaster, pale pine boards, two tall windows to the back onto the snowy forest, a wooden
// easel and a little side table with brushes and a palette (Blender), and a red lamp whose light shows under the door.
// At the easel the visitor makes a Christmas card (the card maker of the earlier build): it goes up on the easel and on
// the card line along the left wall (remembered on this device), and it can be downloaded or shared.
import * as THREE from 'three';
import { t as T } from './i18n.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from './lib/meshopt_decoder_reference.js';
import * as Lights from './lights.js';
import { loadModel } from './furniture.js';
import * as Looks from './looks.js';

const DOOR_X = -4.69, R = { x0: -8.9, x1: -1.45, front: -10.3, back: -14.2, h: 2.9 };
const EASEL = { x: -5.8, z: -13.45, ry: 0.18 };                    // the easel, facing the door a little turned
const TABLE = { x: -5.25, z: -13.4, hx: 1.05, hz: 0.42 };          // the easel and the side table together
// 5 Dec (evening): the eight Santa Tree cards (thesantatree.com) as ready-made cards: the whole design is the card,
// your name and message go on a small note at the foot. [key, name, picture, small picture, ready-made]
const PICS = [
  ['st7', 'Ice tree, yellow', 'st/cards/card7.webp', 'st/cards/t7.webp', true], ['st8', 'Copper tree, green', 'st/cards/card8.webp', 'st/cards/t8.webp', true],
  // 6 Dec: the manor and its friends
  ['st9', 'The manor in the snow', 'st/cards/card9.webp', 'st/cards/t9.webp', true], ['st10', 'Santa Falcon', 'st/cards/card10.webp', 'st/cards/t10.webp', true], ['st11', 'Santa Snowcrawler', 'st/cards/card11.webp', 'st/cards/t11.webp', true], ['st12', 'Peace the horse', 'st/cards/card12.webp', 'st/cards/t12.webp', true], ['st13', 'Airspeeder-5', 'st/cards/card13.webp', 'st/cards/t13.webp', true], ['st14', 'The wish', 'st/cards/card14.webp', 'st/cards/t14.webp', true], ['st15', 'Valkyrie', 'st/cards/card15.webp', 'st/cards/t15.webp', true],
  ['st1', 'Gold tinsel', 'st/cards/card1.webp', 'st/cards/t1.webp', true], ['st2', 'Icy blue tinsel', 'st/cards/card2.webp', 'st/cards/t2.webp', true],
  ['st3', 'Wine red tinsel', 'st/cards/card3.webp', 'st/cards/t3.webp', true], ['st4', 'Candle, green', 'st/cards/card4.webp', 'st/cards/t4.webp', true],
  ['st5', 'Frosted tree, blue', 'st/cards/card5.webp', 'st/cards/t5.webp', true], ['st6', 'Ivory Santa, red', 'st/cards/card6.webp', 'st/cards/t6.webp', true],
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
let signHit = null, heartHits = [], extraHits = [], canvasFront = null, underGlow = null, underLine = null, underLight = null, redOn = true;
let rs = 5; const rnd = () => (rs = (rs * 16807) % 2147483647) / 2147483647;

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; return tx;
}
const loadImg = (k) => {
  if (!imgs.has(k)) { const p = PICS.find(x => x[0] === k) || PICS[0]; const im = new Image(); const pr = new Promise(r => { im.onload = () => r(im); im.onerror = () => r(null); }); im.src = p[2]; imgs.set(k, pr); }
  return imgs.get(k);
};
// draw a card (portrait 5 × 7) onto a 2D context
const FORMATS = { card: ['Card (5 × 7)', 600, 840], post: ['Post (square)', 840, 840], story: ['Story (tall)', 600, 1067] };
// today's quote from The Santa Tree's quote bank (the day of December; after the 25th, the pool)
function todaysQuote() { const Q = window.QUOTE_BANK; if (!Q || !Q.length) return null; const d = new Date(), i = d.getMonth() === 11 && d.getDate() <= 25 ? d.getDate() - 1 : 24 + (d.getDate() % Math.max(1, Q.length - 24)); const q = Q[i] || Q[0]; return { t: (q.t.en || '').replace(/\n/g, ' '), a: q.a }; }
function drawCard(g, W, H, c, im) {
  if ((PICS.find(p => p[0] === c.pic) || [])[4]) return drawReady(g, W, H, c, im);
  const [bg, ink, accent] = PAPERS[c.paper] || PAPERS.cream;
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  const m = W * 0.08, pw = W - 2 * m, ph = H * (c.quote ? 0.5 : 0.56) * (W > H ? 0.86 : 1);
  if (c.frame !== false) { g.strokeStyle = accent; g.lineWidth = Math.max(3, W * 0.012); g.strokeRect(W * 0.025, W * 0.025, W - W * 0.05, H - W * 0.05); g.lineWidth = Math.max(1, W * 0.003); g.strokeRect(W * 0.04, W * 0.04, W - W * 0.08, H - W * 0.08); }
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
  if (c.to) lines.push([c.to, 'italic']);   // 6 Dec: no "Dear", no to and from – the message is free
  if (c.msg) {       // wrap the message
    g.font = `${W * 0.045}px Georgia, serif`;
    for (const para of c.msg.split('\n')) { let line = ''; for (const w of para.split(' ')) { const tryL = line ? line + ' ' + w : w; if (g.measureText(tryL).width > pw * 0.92 && line) { lines.push([line, '']); line = w; } else line = tryL; } lines.push([line, '']); }
  }
  if (c.from) lines.push([c.from, 'italic']);
  for (const [txt, st] of lines.slice(0, 8)) { g.font = `${st} ${W * 0.045}px Georgia, serif`; g.fillText(txt, W / 2, y); y += W * 0.058; }
  const q = c.quote && todaysQuote();
  if (q) {   // today's quote, small, at the foot of the card
    g.fillStyle = accent; g.font = `italic ${W * 0.034}px Georgia, serif`; const words = q.t.split(' '); let line = '', qy = Math.max(y + W * 0.03, H - W * 0.2), out = [];
    for (const w2 of words) { const t2 = line ? line + ' ' + w2 : w2; if (g.measureText(t2).width > pw * 0.9 && line) { out.push(line); line = w2; } else line = t2; } out.push(line);
    for (const l of out.slice(0, 3)) { g.fillText(l, W / 2, qy); qy += W * 0.045; }
    g.font = `${W * 0.028}px Georgia, serif`; g.fillText('— ' + q.a, W / 2, qy + W * 0.005);
  }
}
// a ready-made Santa Tree card: the design fills the card (a soft blurred copy fills any edge), the note at the foot
function drawReady(g, W, H, c, im) {
  g.fillStyle = '#0b1226'; g.fillRect(0, 0, W, H);
  if (im) {
    const rc = Math.max(W / im.width, H / im.height); g.save(); g.filter = 'blur(' + Math.round(W * 0.03) + 'px)'; g.drawImage(im, (W - im.width * rc) / 2, (H - im.height * rc) / 2, im.width * rc, im.height * rc); g.restore();
    const r = Math.min(W / im.width, H / im.height), w = im.width * r, h = im.height * r; g.drawImage(im, (W - w) / 2, (H - h) / 2, w, h);
  }
  const lines = []; if (c.to) lines.push([c.to, 'italic']);
  g.font = `${W * 0.04}px Georgia, serif`;
  if (c.msg) for (const para of c.msg.split('\n')) { let line = ''; for (const w2 of para.split(' ')) { const t2 = line ? line + ' ' + w2 : w2; if (g.measureText(t2).width > W * 0.74 && line) { lines.push([line, '']); line = w2; } else line = t2; } if (line) lines.push([line, '']); }
  if (c.from) lines.push([c.from, 'italic']);
  if (!lines.length) return;
  const L = lines.slice(0, 7), lh = W * 0.052, bh = L.length * lh + W * 0.06, by = H - bh - W * 0.05;
  g.fillStyle = 'rgba(251,246,234,.93)'; g.strokeStyle = '#c9a45c'; g.lineWidth = Math.max(1, W * 0.004);
  const x0 = W * 0.09, bw = W * 0.82; g.beginPath(); g.roundRect ? g.roundRect(x0, by, bw, bh, W * 0.02) : g.rect(x0, by, bw, bh); g.fill(); g.stroke();
  g.fillStyle = '#3a2c22'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; let y = by + W * 0.03 + lh * 0.8;
  for (const [t, st] of L) { g.font = `${st} ${W * 0.04}px Georgia, serif`; g.fillText(t, W / 2, y); y += lh; }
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
  // 5 Dec: the room is now Mathilda's small studio (her two pictures): cream plaster, a white cornice and skirting, wide pale
  // pine boards, two tall windows to the back onto the snowy forest, the easel and a small side table made in Blender
  // (st/studio/Studio_Set.json). A red lamp glows over the door, and its light shows under the door in the hall.
  const plaster = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#efe6d6'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) { const x = rnd() * w, y = rnd() * h, r = 4 + rnd() * 18; const gr = g.createRadialGradient(x, y, 0, x, y, r); const k = rnd() > 0.5; gr.addColorStop(0, k ? 'rgba(255,252,244,.05)' : 'rgba(190,170,140,.035)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); } });
  plaster.wrapS = plaster.wrapT = THREE.RepeatWrapping;
  const lookWalls = [];
  const wallMat = (w, h) => { const tx = plaster.clone(); tx.needsUpdate = true; tx.repeat.set(w / 2.2, h / 2.2); const m = new THREE.MeshStandardMaterial({ map: tx, roughness: 0.95, emissive: 0x1c1813 }); lookWalls.push({ mat: m, sx: w, sy: h }); return m; };
  const trim = new THREE.MeshStandardMaterial({ color: 0xf7f3ea, roughness: 0.6, emissive: 0x1a1814 });
  const add = (geo, mat, x, y, z, ry = 0, rx = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); room.add(m); return m; };
  const box = (w, h, d, mat, x, y, z, ry = 0) => add(new THREE.BoxGeometry(w, h, d), mat, x, y, z, ry);
  const plane = (w, h, mat, x, y, z, ry = 0, rx = 0) => add(new THREE.PlaneGeometry(w, h), mat, x, y, z, ry, rx);
  const WIN = [cx - 1.75, cx + 1.75].map(x => ({ x, w: 1.2, b: 0.78, t: 2.42 }));
  // the back wall, cut round the two windows
  { let u = R.x0; const seg = (x0, x1, y0, y1) => { if (x1 - x0 > 0.001 && y1 - y0 > 0.001) plane(x1 - x0, y1 - y0, wallMat(x1 - x0, y1 - y0), (x0 + x1) / 2, (y0 + y1) / 2, R.back); };
    for (const o of WIN) { seg(u, o.x - o.w / 2, 0, R.h); seg(o.x - o.w / 2, o.x + o.w / 2, 0, o.b); seg(o.x - o.w / 2, o.x + o.w / 2, o.t, R.h); u = o.x + o.w / 2; }
    seg(u, R.x1, 0, R.h); }
  plane(D, R.h, wallMat(D, R.h), R.x0, R.h / 2, cz, Math.PI / 2);
  plane(D, R.h, wallMat(D, R.h), R.x1, R.h / 2, cz, -Math.PI / 2);
  const fw = (w, xm) => plane(w, R.h, wallMat(w, R.h), xm, R.h / 2, R.front, Math.PI);
  fw(-5.87 - R.x0, (R.x0 - 5.87) / 2); fw(R.x1 + 3.51, (R.x1 - 3.51) / 2);
  plane(2.36, R.h - 2.8, wallMat(2.36, 0.1), DOOR_X, (R.h + 2.8) / 2, R.front, Math.PI);
  // skirting and a stepped cornice round the room
  for (const [len, x, z, ry] of [[W, cx, R.back + 0.001, 0], [D, R.x0 + 0.001, cz, Math.PI / 2], [D, R.x1 - 0.001, cz, -Math.PI / 2]]) {
    const n = new THREE.Vector3(0, 0, 1).applyAxisAngle(new THREE.Vector3(0, 1, 0), ry);
    box(len, 0.16, 0.025, trim, x + n.x * 0.0125, 0.08, z + n.z * 0.0125, ry); box(len, 0.02, 0.035, trim, x + n.x * 0.0175, 0.165, z + n.z * 0.0175, ry);
    for (const [hh, dd, yy] of [[0.07, 0.11, R.h - 0.035], [0.05, 0.07, R.h - 0.095], [0.03, 0.045, R.h - 0.135], [0.015, 0.03, R.h - 0.16]]) box(len, hh, dd, trim, x + n.x * dd / 2, yy, z + n.z * dd / 2, ry);
  }
  for (const [w, xm] of [[-5.87 - R.x0, (R.x0 - 5.87) / 2], [R.x1 + 3.51, (R.x1 - 3.51) / 2]]) { box(w, 0.16, 0.025, trim, xm, 0.08, R.front - 0.0125); box(w, 0.07, 0.11, trim, xm, R.h - 0.035, R.front - 0.055); }
  // the windows: deep white reveals, a sill and a window board, glazing bars, and the snowy forest outside
  const view = canvasTex(512, 640, (g, w, h) => {
    const sky = g.createLinearGradient(0, 0, 0, h * 0.62); sky.addColorStop(0, '#c9d2dc'); sky.addColorStop(1, '#eef0ee'); g.fillStyle = sky; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) { const x = rnd() * w; g.strokeStyle = 'rgba(120,115,110,.55)'; g.lineWidth = 2 + rnd() * 3; g.beginPath(); g.moveTo(x, h * 0.75); g.lineTo(x + (rnd() - 0.5) * 20, h * (0.15 + rnd() * 0.3)); g.stroke(); }   // birches far off
    for (let i = 0; i < 9; i++) { const x = (i + 0.3 + rnd() * 0.4) / 9 * w, base = h * (0.8 + rnd() * 0.08), th = h * (0.45 + rnd() * 0.35), tw = th * 0.42;
      for (let k = 0; k < 7; k++) { const y1 = base - th * k / 7, y0 = base - th * (k + 1.8) / 7, ww = tw * (1 - k / 8);
        g.fillStyle = '#3e4a42'; g.beginPath(); g.moveTo(x, y0); g.lineTo(x + ww / 2, y1); g.lineTo(x - ww / 2, y1); g.fill();
        g.fillStyle = 'rgba(248,250,252,.92)'; g.beginPath(); g.moveTo(x, y0 + 3); g.lineTo(x + ww / 2.3, y1 - 5); g.lineTo(x, y0 + th / 14); g.lineTo(x - ww / 2.3, y1 - 5); g.fill(); } }
    const sn = g.createLinearGradient(0, h * 0.78, 0, h); sn.addColorStop(0, '#e9edf0'); sn.addColorStop(1, '#fbfcfc'); g.fillStyle = sn; g.fillRect(0, h * 0.8, w, h * 0.2); });
  const viewMat = new THREE.MeshBasicMaterial({ map: view, color: 0xd8dde2, fog: false });
  const glass = new THREE.MeshBasicMaterial({ color: 0xbcd0e0, transparent: true, opacity: 0.08, depthWrite: false });
  for (const o of WIN) {
    const x0 = o.x - o.w / 2, x1 = o.x + o.w / 2, dep = 0.28, zz = R.back - dep;
    plane(o.w + 1.2, (o.t - o.b) + 1.0, viewMat, o.x, (o.b + o.t) / 2, R.back - 1.6);
    box(0.02, o.t - o.b, dep, trim, x0, (o.b + o.t) / 2, R.back - dep / 2); box(0.02, o.t - o.b, dep, trim, x1, (o.b + o.t) / 2, R.back - dep / 2);
    box(o.w, 0.02, dep, trim, o.x, o.t, R.back - dep / 2); box(o.w + 0.24, 0.04, dep + 0.09, trim, o.x, o.b - 0.02, R.back - dep / 2 + 0.045);
    box(o.w + 0.3, 0.12, 0.03, trim, o.x, o.b - 0.11, R.back + 0.015);
    for (const s of [-1, 1]) box(0.09, o.t - o.b + 0.18, 0.035, trim, o.x + s * (o.w / 2 + 0.045), (o.b + o.t) / 2 + 0.03, R.back + 0.0175);   // architraves
    box(o.w + 0.36, 0.1, 0.05, trim, o.x, o.t + 0.17, R.back + 0.025); box(o.w + 0.44, 0.035, 0.08, trim, o.x, o.t + 0.235, R.back + 0.04);
    // two casements, each with six panes, and the meeting rail
    for (const k of [0, 0.5, 1]) box(0.05, o.t - o.b, 0.05, trim, x0 + 0.025 + k * (o.w - 0.05), (o.b + o.t) / 2, zz + 0.06);
    for (const v of [0, 0.36, 0.64, 1]) box(o.w, v === 0.36 ? 0.06 : 0.045, 0.05, trim, o.x, o.b + 0.02 + v * (o.t - o.b - 0.04), zz + 0.06);
    for (const k of [0.25, 0.75]) box(0.025, o.t - o.b, 0.03, trim, x0 + k * o.w, (o.b + o.t) / 2, zz + 0.06);
    for (const v of [0.18, 0.82]) box(o.w, 0.025, 0.03, trim, o.x, o.b + v * (o.t - o.b), zz + 0.06);
    plane(o.w, o.t - o.b, glass, o.x, (o.b + o.t) / 2, zz + 0.05);
    add(new THREE.CylinderGeometry(0.008, 0.008, 0.1, 8), new THREE.MeshStandardMaterial({ color: 0xc9a25a, metalness: 0.8, roughness: 0.3 }), o.x + 0.05, o.b + 0.36 * (o.t - o.b), zz + 0.1);
  }
  // floor: wide pale pine boards
  const boards = canvasTex(512, 512, (g, w, h) => { for (let i = 0; i < 8; i++) { const v = 205 + ((i * 37) % 5) * 6;
      g.fillStyle = `rgb(${v},${v - 32},${v - 78})`; g.fillRect(i * 64, 0, 64, h);
      for (let k = 0; k < 14; k++) { g.strokeStyle = `rgba(150,105,60,${0.06 + rnd() * 0.1})`; g.lineWidth = 1 + rnd() * 2; g.beginPath(); const x = i * 64 + 4 + rnd() * 56; g.moveTo(x, 0); g.bezierCurveTo(x + 6, h * 0.3, x - 6, h * 0.6, x + 3, h); g.stroke(); }
      if (rnd() > 0.4) { const kx = i * 64 + 15 + rnd() * 34, ky = rnd() * h; g.fillStyle = 'rgba(120,75,35,.35)'; g.beginPath(); g.ellipse(kx, ky, 3, 6, 0, 0, 7); g.fill(); }
      g.fillStyle = 'rgba(90,60,30,.4)'; g.fillRect(i * 64, 0, 1.5, h); g.fillRect(i * 64, (i * 151) % h, 64, 1.5); } });
  boards.wrapS = boards.wrapT = THREE.RepeatWrapping; boards.repeat.set(W / 2.6, D / 2.6);
  { const fm = new THREE.MeshStandardMaterial({ map: boards, roughness: 0.55, emissive: 0x1c140b }); plane(W, D, fm, cx, 0.002, cz, 0, -Math.PI / 2);
    Looks.register('cardroom', 'The studio', { walls: lookWalls, floors: [{ mat: fm, sx: W, sy: D }] }); }
  plane(W, D, new THREE.MeshStandardMaterial({ color: 0xf4efe4, roughness: 0.9, emissive: 0x14120e }), cx, R.h, cz, 0, Math.PI / 2);

  // the easel and the side table (Blender). The canvas on the easel shows the newest card you made, or the pencil drawing.
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const drawing = new THREE.TextureLoader().load('st/studio/drawing.webp'); drawing.colorSpace = THREE.SRGBColorSpace; drawing.anisotropy = 4;
  canvasFront = new THREE.MeshStandardMaterial({ map: drawing, roughness: 0.9, emissive: 0xffffff, emissiveMap: drawing, emissiveIntensity: 0.18, side: THREE.DoubleSide });
  fetch('st/studio/Studio_Set.json').then(r => r.json()).then(j => {
    const u8 = j.u8 || (() => { const bin = atob(j.glb), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return a; })();   /* j.u8: a packed model, already unpacked (index.html) */
    loader.parse(u8.buffer, '', g => {
      g.scene.traverse(o => { if (!o.isMesh) return; if (o.material.name === 'ST_Drawing') {   // the canvas face: its picture mapping, rebuilt from its corners (compression drops it)
          const pos = o.geometry.attributes.position; o.geometry.computeBoundingBox(); const bb = o.geometry.boundingBox, uv = new Float32Array(pos.count * 2);
          for (let i = 0; i < pos.count; i++) { uv[2 * i] = (pos.getX(i) - bb.min.x) / (bb.max.x - bb.min.x); uv[2 * i + 1] = (pos.getY(i) - bb.min.y) / (bb.max.y - bb.min.y); }
          o.geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); o.material = canvasFront; } else { o.material.envMap = a.env; o.material.envMapIntensity = 0.45; o.material.emissive = o.material.color.clone().multiplyScalar(0.14); } });
      const easel = g.scene.getObjectByName('Easel'), table = g.scene.getObjectByName('Side_Table');
      easel.position.set(EASEL.x, 0, EASEL.z); easel.rotation.y = EASEL.ry; room.add(easel);
      table.position.set(EASEL.x + 1.1, 0, EASEL.z + 0.2); table.rotation.y = -0.35; room.add(table);
      { // 5 Dec: a little folded card on the table: "Send a message" – click it to make and send your card
        table.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(table);
        let top = 0.75, best = 0; table.traverse(o => { if (!o.isMesh) return; const b = new THREE.Box3().setFromObject(o), a = (b.max.x - b.min.x) * (b.max.z - b.min.z); if (a > best) { best = a; top = b.max.y; bb.copy(b); } });   // 5 Dec: on the table top itself, not on top of the brush jar
        const tx = canvasTex(512, 256, (q, w, h) => { q.fillStyle = '#fbf6ea'; q.fillRect(0, 0, w, h); q.strokeStyle = '#b8954f'; q.lineWidth = 8; q.strokeRect(10, 10, w - 20, h - 20);
          q.fillStyle = '#8e1c22'; q.textAlign = 'center'; q.font = 'italic 600 62px Georgia, serif'; q.fillText(T('Send a message'), w / 2, 128); q.font = '44px Georgia, serif'; q.fillStyle = '#3b6b3a'; q.fillText('✉  ✦  ❄', w / 2, 200); });
        const m = new THREE.MeshBasicMaterial({ map: tx, side: THREE.DoubleSide }), tent = new THREE.Group();
        for (const k of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.17), m); p.position.set(0, 0.075, k * 0.03); p.rotation.x = -k * 0.36; if (k < 0) p.rotation.y = Math.PI; tent.add(p); extraHits.push(p); }
        tent.position.set((bb.min.x + bb.max.x) / 2 - 0.05, top + 0.002, (bb.min.z + bb.max.z) / 2 + 0.12); tent.rotation.y = 0.75; room.add(tent);
      { // 5 Dec (evening): Mathilda's glowing glass heart beside the card: touch it to wish for decorations, features and story updates
        const hm = new THREE.SpriteMaterial({ map: new THREE.TextureLoader().load('st/studio/heart.webp', t => { t.colorSpace = THREE.SRGBColorSpace; }), transparent: true, alphaTest: 0.05 });
        const heart = new THREE.Sprite(hm); heart.scale.set(0.3, 0.3 * 466 / 512, 1); heart.center.set(0.5, 0);
        heart.position.set((bb.min.x + bb.max.x) / 2 + 0.16, top + 0.003, (bb.min.z + bb.max.z) / 2 - 0.08); room.add(heart); heartHits.push(heart);
        const pl = new THREE.PointLight(0xff4fa0, 0.7, 1.6, 2); pl.position.set(heart.position.x, top + 0.18, heart.position.z + 0.15); room.add(pl); } }
      showNewest();
    });
  }).catch(e => console.warn('studio set', e));
  // a white pendant and a soft fill light
  add(new THREE.CylinderGeometry(0.004, 0.004, 0.5, 6), trim, cx, R.h - 0.25, cz);
  const shade = add(new THREE.SphereGeometry(0.22, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xf6f1e6, roughness: 0.6, side: THREE.DoubleSide, emissive: 0xffe2b0, emissiveIntensity: 0.35 }), cx, R.h - 0.5, cz);
  const lamp = new THREE.PointLight(0xffe2bc, 2.6, 9, 1.4); lamp.position.set(cx, R.h - 0.75, cz); room.add(lamp);
  const fill = new THREE.PointLight(0xe8eef6, 1.3, 8, 1.6); fill.position.set(cx, 1.8, R.back + 0.6); room.add(fill);   // daylight from the windows
  Lights.register({ id: 'cardPendant', name: 'the lamp in the studio', scene: 'boutique', meshes: [shade], set: on => { lamp.intensity = on ? 2.6 : 0; fill.intensity = on ? 1.3 : 0.5; shade.material.emissiveIntensity = on ? 0.35 : 0; } });
  // the red lamp over the door inside, its light in the room, and the red glow under the door in the hall
  const redGlass = add(new THREE.BoxGeometry(0.34, 0.14, 0.08), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 0.12, 0.08) }), DOOR_X, 2.62, R.front - 0.05);
  box(0.4, 0.03, 0.1, trim, DOOR_X, 2.7, R.front - 0.05);
  const red = new THREE.PointLight(0xff2414, 4.2, 7.5, 1.3); red.position.set(DOOR_X, 2.3, R.front - 0.5); room.add(red);
  const red2 = new THREE.PointLight(0xff1a10, 1.6, 4.5, 1.5); red2.position.set(R.x0 + 0.6, 0.4, R.front - 0.4); room.add(red2);
  const glowTex = canvasTex(256, 64, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,40,24,1)'); gr.addColorStop(0.25, 'rgba(255,30,20,.55)'); gr.addColorStop(1, 'rgba(255,20,10,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const sides = g.createLinearGradient(0, 0, w, 0); sides.addColorStop(0, 'rgba(0,0,0,1)'); sides.addColorStop(0.12, 'rgba(0,0,0,0)'); sides.addColorStop(0.88, 'rgba(0,0,0,0)'); sides.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = sides; g.fillRect(0, 0, w, h); });
  underGlow = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.1), new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.85 }));
  underGlow.rotation.x = -Math.PI / 2; underGlow.position.set(DOOR_X, 0.006, -10.175 + 0.56); a.scene.add(underGlow);
  underLine = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 0.016), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 0.2, 0.12) })); underLine.position.set(DOOR_X, 0.008, -10.175 + 0.075); a.scene.add(underLine);
  const hallRed = new THREE.PointLight(0xff2214, 1.1, 2.8, 1.6); hallRed.position.set(DOOR_X, 0.12, -10.175 + 0.5); a.scene.add(hallRed); underLight = hallRed;
  Lights.register({ id: 'studioRed', name: 'the red lamp in the studio', scene: 'boutique', meshes: [redGlass], set: on => { redOn = on; red.intensity = on ? 4.2 : 0; red2.intensity = on ? 1.6 : 0; redGlass.material.color.setRGB(on ? 2.2 : 0.35, on ? 0.12 : 0.05, on ? 0.08 : 0.04); } });

  // the card line on the left wall: two strands of twine with a pine garland above, the cards held by little pegs
  lineGroup = new THREE.Group(); room.add(lineGroup);
  const twine = new THREE.MeshStandardMaterial({ color: 0xb89a6c, roughness: 0.9 });
  for (const y of [2.05, 1.6]) {
    const pts = []; for (let i = 0; i <= 24; i++) { const u = i / 24; pts.push(new THREE.Vector3(R.x0 + 0.08, y - Math.sin(u * Math.PI) * 0.12, R.front - 0.5 - u * (D - 1.0))); }
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.004, 4), twine, 0, 0, 0);
  }
  { const pts = []; for (let i = 0; i <= 30; i++) { const u = i / 30; pts.push(new THREE.Vector3(R.x0 + 0.1, 2.55 - Math.abs(Math.sin(u * Math.PI * 3)) * 0.16, R.front - 0.2 - u * (D - 0.4))); }
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 90, 0.05, 6), new THREE.MeshStandardMaterial({ color: 0x27472f, roughness: 0.95, emissive: 0x050a06 }), 0, 0, 0);
    const berry = new THREE.MeshStandardMaterial({ color: 0x9b1c2a, roughness: 0.5, emissive: 0x200406 }), gold = new THREE.MeshStandardMaterial({ color: 0xc99a52, metalness: 0.85, roughness: 0.3, envMap: a.env });
    for (let i = 0; i < 40; i++) { const p = pts[(i * 3) % pts.length]; add(new THREE.SphereGeometry(0.018, 6, 4), i % 3 ? berry : gold, p.x + 0.05, p.y + 0.03, p.z + (i % 5 - 2) * 0.03); } }
  // 5 Dec: a little lit sign on a stand by the door, so you see where the cards are made
  { const sign = canvasTex(512, 320, (q, w, h) => { q.fillStyle = '#2f3a2c'; q.fillRect(0, 0, w, h); q.strokeStyle = '#d8b46a'; q.lineWidth = 10; q.strokeRect(10, 10, w - 20, h - 20);
      q.fillStyle = '#f3e6c4'; q.textAlign = 'center'; q.font = 'italic 46px Georgia, serif'; q.fillText('✦ Christmas cards ✦', w / 2, 120); q.font = '30px Georgia, serif'; q.fillText('Send a card this Christmas', w / 2, 180, w - 60); q.fillText('to someone you love or think about', w / 2, 225, w - 60); });   /* 7 Dec (late evening): Mathilda's new words */
    const stand = new THREE.MeshStandardMaterial({ color: 0x8a5a35, roughness: 0.6, emissive: 0x1c1008 });
    const sg = new THREE.Group(); sg.position.set(-7.4, 0, -12.7); sg.rotation.y = 0.85; room.add(sg);
    for (const sx of [-0.28, 0.28]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.35, 0.04), stand); l.position.set(sx, 0.67, 0); sg.add(l); }
    const board = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.45), new THREE.MeshBasicMaterial({ map: sign })); board.position.set(0, 1.12, 0.025); sg.add(board); signHit = board; }
  // hit area round the easel and the side table
  tableHit = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.8, 1.0), new THREE.MeshBasicMaterial({ visible: false })); tableHit.position.set(TABLE.x, 0.9, TABLE.z); tableHit.rotation.y = EASEL.ry; room.add(tableHit);
  hangAll();
}
// the easel shows the newest card made here; with none yet, the pencil drawing
async function showNewest() {
  if (!canvasFront) return;
  const own = saved(), c = own[own.length - 1]; if (!c) return;
  const im = await loadImg(c.pic), cv = document.createElement('canvas'); cv.width = 700; cv.height = 600;
  const g = cv.getContext('2d'); g.fillStyle = '#efe7d8'; g.fillRect(0, 0, 700, 600);
  const card = document.createElement('canvas'); card.width = 380; card.height = 532; drawCard(card.getContext('2d'), 380, 532, c, im);
  g.save(); g.translate(350, 300); g.rotate(-0.03); g.shadowColor = 'rgba(0,0,0,.3)'; g.shadowBlur = 18; g.drawImage(card, -190 * 1.03, -266 * 1.03, 380 * 1.03, 532 * 1.03); g.restore();
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
  canvasFront.map = tx; canvasFront.emissiveMap = tx; canvasFront.needsUpdate = true;
}

// the card line: preset cards and the visitor's own, in slots along the two strands
const SLOTS = 18;
function slotPos(i) {   // along the left wall
  const row = i % 2, k = Math.floor(i / 2), n = 9, D = R.front - R.back, u = (k + 0.5) / n;
  const z = R.front - 0.5 - u * (D - 1.0), y = (row ? 1.6 : 2.05) - Math.sin(u * Math.PI) * 0.12;
  return new THREE.Vector3(R.x0 + 0.085, y, z);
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
    const g = new THREE.Group(); g.position.copy(pos); g.rotation.set(0, Math.PI / 2, Math.sin(i * 2.3) * 0.06); lineGroup.add(g);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.28), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.85, emissive: 0xffffff, emissiveMap: tx, emissiveIntensity: 0.3 }));
    m.position.set(0, -0.15, 0); g.add(m);
    const pg = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.06, 0.012), peg); pg.position.set(0, -0.015, 0.008); g.add(pg);
  }
}

// ---------------------------------------------------------------- the card maker
const CSS = `
.cm-wrap{position:fixed;inset:0;z-index:7;display:flex;align-items:center;justify-content:center;background:rgba(20,14,8,.55);padding:14px}
.cm{background:#f6efe1;color:#33281f;border:1px solid #c9b48f;border-radius:14px;box-shadow:0 16px 50px #000a;width:min(880px,100%);max-height:calc(100vh - 28px);overflow:auto;display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:18px;padding:18px 20px}
.cm h2{grid-area:h;margin:0;font:italic 600 26px Georgia,serif;display:flex;justify-content:space-between;align-items:center}
.cm h2 button{min-height:38px;min-width:38px;padding:0;font-size:20px}
.cm label{display:block;font:600 12px "Avenir Next",system-ui,sans-serif;letter-spacing:.04em;margin:10px 0 5px;color:#6b5a48;text-transform:uppercase}
.cm .pics{display:grid;grid-template-columns:repeat(6,1fr);gap:6px}
.cm .pics button{min-height:0;aspect-ratio:3/4;padding:0;border-radius:6px;border:2px solid transparent;background:#ddd center/cover no-repeat}
.cm .pics button[aria-pressed=true]{border-color:#9b1c2a;box-shadow:0 0 0 2px #f3d28a}
.cm .papers{display:flex;gap:8px}.cm .papers button{width:44px;min-height:36px;border-radius:18px;border:2px solid #b8a68a;padding:0}
.cm .papers button[aria-pressed=true]{outline:3px solid #9b1c2a;outline-offset:1px}
.cm input,.cm select,.cm textarea{width:100%;font:15px Georgia,serif;padding:8px 10px;border:1px solid #b8a68a;border-radius:8px;background:#fffdf8;color:#33281f}
.cm textarea{resize:vertical;min-height:70px}
.cm .row{display:grid;grid-template-columns:1fr 1fr;gap:10px}.cm .cm-chk{display:flex;align-items:center;gap:6px;text-transform:none;letter-spacing:0;font:14px Georgia,serif;color:#33281f;margin:4px 0}.cm .cm-chk input{width:auto}
.cm canvas{width:100%;height:auto;border-radius:6px;box-shadow:0 6px 20px rgba(0,0,0,.35);display:block}
.cm .acts{display:flex;flex-direction:column;gap:8px;margin-top:12px}
.cm .acts button{min-height:44px}.cm .cm-share{display:grid;grid-template-columns:1fr 1fr;gap:8px}.cm .cm-note{font:12px/1.4 system-ui,sans-serif;color:#7a6a58}.cm .acts .primary{background:#9b1c2a;color:#fff;border-color:#7a1420}
.cm{grid-template-areas:"h h" "f c" "f a";align-items:start}.cm .cm-f{grid-area:f}.cm .cm-c{grid-area:c}.cm .cm-a{grid-area:a}
.cm .cm-pick{grid-area:f/f/a/c}   /* 7 Dec (evening): two steps – first scroll and pick a picture, then the card itself to write and send */
.cm[data-step=pick]{grid-template-columns:1fr;grid-template-areas:"h" "f"}.cm[data-step=pick] .cm-pick{grid-area:f}
.cm[data-step=pick] .cm-f,.cm[data-step=pick] .cm-c,.cm[data-step=pick] .cm-a,.cm[data-step=pick] .cm-back,.cm[data-step=edit] .cm-pick{display:none}
.cm .cm-pick .pics{grid-template-columns:repeat(5,1fr);gap:12px}.cm .cm-pick .pics button{border-radius:8px;box-shadow:0 3px 10px rgba(0,0,0,.18);transition:transform .15s}
.cm .cm-pick .pics button:hover,.cm .cm-pick .pics button:focus-visible{transform:translateY(-3px);border-color:#9b1c2a}
.cm .cm-hint{margin:0 0 12px;font:15px Georgia,serif;color:#6b5a48}
.cm h2 .cm-back{font:600 14px "Avenir Next",system-ui,sans-serif;padding:0 14px;min-width:0;margin-right:auto;margin-left:12px}
.cm h2 .cm-ttl{white-space:nowrap}
@media(max-width:720px){.cm{grid-template-columns:1fr;grid-template-areas:"h" "c" "f" "a"}.cm .cm-c canvas{max-width:240px;margin:0 auto}.cm .cm-pick .pics{grid-template-columns:repeat(3,1fr);gap:8px}.cm h2{font-size:21px;flex-wrap:wrap}.cm h2 .cm-back{order:3;margin:8px 0 0;width:100%}}`;
// 5 Dec (evening): the wish cloud, as on thesantatree.com: wishes for decorations, features and story updates go to Santa
const SANTA = 'santa@thesantatree.com';
export function openWishCloud() {
  if (ui) return;
  if (!document.getElementById('wcCss')) { const st = document.createElement('style'); st.id = 'wcCss'; st.textContent = `.wc-wrap{position:fixed;inset:0;z-index:30;display:grid;place-items:center;background:#0006;padding:16px}
.wc{position:relative;width:min(560px,100%);background:linear-gradient(160deg,#0f1b33,#0a1224);color:#fff;border:1px solid #ffffff2a;border-radius:18px;padding:30px clamp(18px,5vw,40px) 26px;text-align:center;box-shadow:0 20px 50px #0009;font-family:system-ui,sans-serif}
.wc h2{margin:0 0 16px;font:italic 700 clamp(24px,4.4vw,34px)/1.2 Georgia,'Playfair Display',serif;color:#f2d79a}
.wc p{margin:0 0 12px;font-size:17px;line-height:1.5}.wc .wc-note{font-style:italic;color:#b9c0cf;font-size:15px}
.wc .wc-go{display:inline-block;margin:10px 0 18px;padding:15px 36px;border-radius:999px;background:#ead8a4;color:#1d1a12;font:600 15px system-ui;letter-spacing:.14em;text-decoration:none}
.wc .wc-row{display:flex;gap:12px;align-items:center;justify-content:center;flex-wrap:wrap}.wc .wc-mail{color:#f2d79a;font-weight:600;font-size:17px}
.wc .wc-copy{min-height:40px;padding:0 16px;border-radius:10px;border:1px solid #ffffff44;background:#0d1628;color:#fff;font:15px system-ui;cursor:pointer}
.wc .wc-x{position:absolute;top:10px;right:14px;width:36px;height:36px;border:0;background:none;color:#cfd5e2;font-size:26px;cursor:pointer}`; document.head.appendChild(st); }
  ui = document.createElement('div'); ui.className = 'wc-wrap';
  ui.innerHTML = `<div class="wc" role="dialog" aria-modal="true" aria-label="Wishes for decorations, features and story updates">
    <button type="button" class="wc-x" aria-label="Close">×</button>
    <h2>Wishes for decorations, features and story updates</h2>
    <p>Is there a decoration, a feature or a turn in the story you would love to see? Tell Santa!</p>
    <p class="wc-note">We read every wish. New decorations, features and story updates are added when time allows – so keep an eye on your tree.</p>
    <a class="wc-go" href="mailto:${SANTA}?subject=${encodeURIComponent('A wish for The Santa Tree')}">WRITE TO SANTA</a>
    <div class="wc-row"><span class="wc-mail">${SANTA}</span><button type="button" class="wc-copy">Copy address</button></div></div>`;
  document.body.appendChild(ui); app.onModal && app.onModal(true);
  const close = () => { if (!ui) return; ui.remove(); ui = null; app.onModal && app.onModal(false); };
  ui.querySelector('.wc-x').onclick = close; ui.addEventListener('pointerdown', e => { e.stopPropagation(); if (e.target === ui) close(); });
  ui.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  const cp = ui.querySelector('.wc-copy'); cp.onclick = () => { (navigator.clipboard ? navigator.clipboard.writeText(SANTA) : Promise.reject()).then(() => { cp.textContent = 'Copied'; }, () => { cp.textContent = SANTA; }); };
  ui.querySelector('.wc-go').focus();
}
export function openMaker() {
  if (ui) return;
  if (!document.getElementById('cmCss')) { const st = document.createElement('style'); st.id = 'cmCss'; st.textContent = CSS; document.head.appendChild(st); }
  const c = { pic: 'st7', greet: 'God Jul', msg: '', to: '', from: '', paper: 'cream', fmt: 'card', frame: true, quote: false };
  ui = document.createElement('div'); ui.className = 'cm-wrap';
  ui.innerHTML = `<div class="cm" role="dialog" aria-label="Make a Christmas card" data-step="pick">
    <h2><span class="cm-ttl">Choose a picture</span><button type="button" class="cm-back">← Choose another picture</button><button type="button" class="cm-x" aria-label="Close">×</button></h2>
    <div class="cm-pick"><p class="cm-hint">Scroll through the pictures and tap the one you like.</p><div class="pics">${PICS.map(([k, n, s, t]) => `<button type="button" data-k="${k}" title="${n}" aria-label="${n}" style="background-image:url(${t || s})"></button>`).join('')}</div></div>
    <div class="cm-f">
      <label for="cmGreet">Greeting</label><select id="cmGreet">${GREETINGS.map(g => `<option>${g}</option>`).join('')}</select>
      <label for="cmMsg">Your words</label><textarea id="cmMsg" maxlength="320" rows="5" placeholder="Write anything you like – a line, a wish, a name or two…"></textarea>
      <div class="row"><div><label for="cmFmt">Format</label><select id="cmFmt">${Object.entries(FORMATS).map(([k, v]) => `<option value="${k}">${v[0]}</option>`).join('')}</select></div>
        <div><label>Extras</label><label class="cm-chk"><input type="checkbox" id="cmFrame" checked> Gold frame</label><label class="cm-chk"><input type="checkbox" id="cmQuote"> Include today's quote</label></div></div>
      <label>Paper</label><div class="papers">${Object.entries(PAPERS).map(([k, v]) => `<button type="button" data-p="${k}" aria-label="${k} paper" style="background:${v[0]}"></button>`).join('')}</div>
    </div>
    <div class="cm-c"><canvas width="600" height="840" aria-label="Your card"></canvas></div>
      <div class="cm-a"><div class="acts"><button type="button" class="primary cm-hang">Hang it on the card line</button><button type="button" class="cm-dl">Save picture</button><div class="cm-share"><button type="button" class="cm-sh">Share…</button><button type="button" class="cm-wa">WhatsApp</button><button type="button" class="cm-sms">SMS</button><button type="button" class="cm-cp">Copy link</button><button type="button" class="cm-x2">X</button><button type="button" class="cm-fb">Facebook</button><button type="button" class="cm-li">LinkedIn</button><button type="button" class="cm-tt">TikTok</button></div><small class="cm-note">On a phone, Share… lets you pick any app (TikTok and Instagram too) with the picture. X, Facebook, LinkedIn and TikTok also save the picture, so you can add it to your post. Your card is made on this device and is not sent to us.</small></div></div>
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
  const step = k => { const d = $('.cm'); d.dataset.step = k; $('.cm-ttl').textContent = k === 'pick' ? 'Choose a picture' : 'Write your card'; d.scrollTop = 0; };
  $('.pics').onclick = e => { const b = e.target.closest('button'); if (b) { c.pic = b.dataset.k; draw(); step('edit'); } };
  $('.cm-back').onclick = () => { step('pick'); const b = $('.pics button[aria-pressed=true]'); b && b.scrollIntoView({ block: 'center' }); };
  $('.papers').onclick = e => { const b = e.target.closest('button'); if (b) { c.paper = b.dataset.p; draw(); } };
  $('#cmGreet').onchange = e => { c.greet = e.target.value; draw(); };
  $('#cmFmt').onchange = e => { c.fmt = e.target.value; const f = FORMATS[c.fmt]; cv.width = f[1]; cv.height = f[2]; draw(); };
  $('#cmFrame').onchange = e => { c.frame = e.target.checked; draw(); };
  $('#cmQuote').onchange = e => { c.quote = e.target.checked; draw(); };
  for (const [id, k] of [['#cmMsg', 'msg']]) $(id).oninput = e => { c[k] = e.target.value; draw(); };
  $('.cm-hang').onclick = () => {
    const list = saved(); list.push({ ...c }); try { localStorage.setItem(KEY, JSON.stringify(list.slice(-12))); } catch (e) {}
    hangAll(); showNewest(); close();   // 5 Dec (evening): no message box in the studio
  };
  $('.cm-dl').onclick = () => cv.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'christmas-card.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }, 'image/png');
  // sharing, as in The Santa Tree: the share sheet on phones (with the picture), otherwise the picture is saved
  const LINK = 'https://thesantatree.com', text = () => `${c.greet}! ${c.msg ? c.msg.replace(/\s+/g, ' ') + ' ' : ''}${LINK}`.trim(), plain = () => `${c.greet}! ${c.msg ? c.msg.replace(/\s+/g, ' ') : ''}`.trim();
  const save = () => $('.cm-dl').onclick();
  $('.cm-sh').onclick = () => cv.toBlob(async b => {
    const f = new File([b], 'christmas-card.png', { type: 'image/png' });
    try { if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], text: text() }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
    save(); app.setHint && app.setHint('The card picture was saved – add it to your post or message');
  }, 'image/png');
  $('.cm-wa').onclick = () => { save(); window.open('https://wa.me/?text=' + encodeURIComponent(text()), '_blank', 'noopener'); };
  $('.cm-sms').onclick = () => { location.href = 'sms:?&body=' + encodeURIComponent(text()); };
  // 6 Dec: X, Facebook, LinkedIn and TikTok. The sites take a link and words, not a picture, so the picture is saved too
  const open = u => window.open(u, '_blank', 'noopener');
  $('.cm-x2').onclick = () => { save(); open('https://x.com/intent/post?text=' + encodeURIComponent(plain()) + '&url=' + encodeURIComponent(LINK)); };
  $('.cm-fb').onclick = () => { save(); open('https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(LINK)); };
  $('.cm-li').onclick = () => { save(); open('https://www.linkedin.com/sharing/share-offsite/?url=' + encodeURIComponent(LINK)); };
  $('.cm-tt').onclick = () => cv.toBlob(async b => {   // TikTok has no web share link: the share sheet on phones, otherwise save the picture and open TikTok's upload page
    const f = new File([b], 'christmas-card.png', { type: 'image/png' });
    try { if (navigator.canShare && navigator.canShare({ files: [f] }) && /Android|iPhone|iPad/i.test(navigator.userAgent)) { await navigator.share({ files: [f], text: text() }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
    save(); try { await navigator.clipboard.writeText(text()); } catch (e) {} open('https://www.tiktok.com/upload');
    app.setHint && app.setHint('The card was saved and the words copied – add them in TikTok');
  }, 'image/png');
  $('.cm-cp').onclick = async () => { try { await navigator.clipboard.writeText(LINK); $('.cm-cp').textContent = 'Link copied'; } catch (e) { $('.cm-cp').textContent = LINK; } };
  draw(); $('#cmMsg').focus();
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
  return true;
}
export function inside(x, z) { return !!door && x > R.x0 && x < R.x1 && z < R.front + 0.05 && z > R.back; }
export function nearTable(x, z) { return !!door && door.open > 0.6 && inside(x, z) && z < R.front - 0.6; }   // anywhere in the studio, past the doorway
export function busy() { return !!ui; }
// 6 Dec: the hint that floats over the "Send a message" card on the table while you are in the studio
const _sp = new THREE.Vector3();
export function spots(out, px, pz) {
  if (!door || door.open < 0.6 || ui || !extraHits.length || !inside(px, pz)) return;
  extraHits[0].getWorldPosition(_sp); out.push({ key: 'card', text: 'Click the card to send a message', x: _sp.x, y: _sp.y + 0.12, z: _sp.z, range: 5 });
  if (heartHits[0]) { heartHits[0].getWorldPosition(_sp); out.push({ key: 'heart', text: 'Touch the heart to wish for something new', x: _sp.x, y: _sp.y + 0.36, z: _sp.z, range: 5 }); }
}
export function handleClick(ray) {
  if (!door || door.open < 0.6 || !tableHit) return false;
  const hh = heartHits.length && ray.intersectObjects(heartHits, false)[0];
  if (hh && hh.distance < 5) { openWishCloud(); return true; }
  const h = ray.intersectObjects([tableHit, ...(signHit ? [signHit] : []), ...extraHits], false)[0];
  if (!h || h.distance > 5) return false;
  openMaker(); return true;
}
export function tick(dt) {
  if (!room) return; t += dt; room.visible = !!door && door.open > 0.01;
  if (underGlow) { const k = redOn ? (1 - 0.6 * (door ? door.open : 0)) * (0.92 + 0.08 * Math.sin(t * 1.7)) : 0; underGlow.material.opacity = 0.85 * k; underLine.visible = redOn && (!door || door.open < 0.05); underLight.intensity = 1.1 * k; underGlow.visible = k > 0.01; }
}
