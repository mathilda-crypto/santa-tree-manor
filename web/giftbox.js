// 8 Dec: what else the green present on the Think, Feel & Dream table can hold (Mathilda). The first time it is opened it
// holds the matcha set (matcha.js); after that, every time you open it again – or come back – it holds one of these, at
// random, never the same twice in a row: "Social Experiment" in wooden letter blocks, a board game, the green velvet book
// "Hope · Whispers", soft towels, two champagne glasses, a scented candle, a gift card for a year free of dishes, and a
// handwritten note "My favorite song". All made here in code and canvas (no downloads). Inside the box: x ±0.26, z ±0.2
// (z+ is the front), the silk bed at y = 0 of the group; the walls rise 0.13 above it.
import * as THREE from 'three';

let env = null;
const cv = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const std = o => new THREE.MeshStandardMaterial({ envMap: env, ...o });
const SCRIPT = '"Snell Roundhand", "Apple Chancery", "Segoe Script", "Brush Script MT", "Lucida Handwriting", cursive';
const flat = (w, d, map, o = {}) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), std({ map, roughness: 0.8, ...o })); m.rotation.x = -Math.PI / 2; return m; };

// 1 · "Social Experiment" in wooden letter blocks
const letterTex = {};
function letter(ch, hue) {
  const k = ch + hue; if (letterTex[k]) return letterTex[k];
  return letterTex[k] = cv(128, 128, (g) => {
    const gr = g.createLinearGradient(0, 0, 128, 128); gr.addColorStop(0, '#e9cf9e'); gr.addColorStop(1, '#d1ad72'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    g.strokeStyle = 'rgba(140,96,40,.18)'; g.lineWidth = 2; for (let y = 6; y < 128; y += 9) { g.beginPath(); g.moveTo(0, y + Math.sin(y) * 2); g.bezierCurveTo(40, y - 3, 90, y + 4, 128, y); g.stroke(); }
    g.strokeStyle = 'rgba(110,70,25,.45)'; g.lineWidth = 6; g.strokeRect(9, 9, 110, 110);
    g.fillStyle = hue; g.font = '800 84px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, 64, 70);
  });
}
function blocks() {
  const G = new THREE.Group(), S = 0.044, side = std({ color: 0xdcbb83, roughness: 0.7, emissive: 0x2a1c08 }), cols = ['#b8322a', '#2c6a3c', '#2f5aa0', '#c9862a'];
  const row = (word, z, tilt) => [...word].forEach((ch, i) => {
    const face = std({ map: letter(ch, cols[(i + word.length) % 4]), roughness: 0.65, emissive: 0x2a1c08 });
    const b = new THREE.Mesh(new THREE.BoxGeometry(S, S, S), [side, side, face, side, side, side]);   /* the letter on top, where you look from */
    b.position.set((i - (word.length - 1) / 2) * (S + 0.003), S / 2, z + (Math.random() - 0.5) * 0.004); b.rotation.y = tilt + (Math.random() - 0.5) * 0.12; G.add(b);
  });
  row('SOCIAL', -0.045, 0); row('EXPERIMENT', 0.04, 0);
  return { g: G, say: 'Social Experiment – spelt out in wooden blocks' };
}
// 2 · a board game of our own: a folded-out board with a winding track, tiles, little figures, cards and a die
function boardGame() {
  const G = new THREE.Group();
  const board = flat(0.44, 0.33, cv(880, 660, (g, W, H) => {
    g.fillStyle = '#2f5d34'; g.fillRect(0, 0, W, H); g.fillStyle = '#6e4a2a'; g.fillRect(0, 0, W, 26); g.fillRect(0, H - 26, W, 26); g.fillRect(0, 0, 26, H); g.fillRect(W - 26, 0, 26, H);
    for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(${90 + Math.random() * 60},${140 + Math.random() * 60},${70 + Math.random() * 40},.35)`; g.beginPath(); g.arc(40 + Math.random() * (W - 80), 40 + Math.random() * (H - 80), 10 + Math.random() * 40, 0, 7); g.fill(); }
    const hex = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); for (let k = 0; k < 6; k++) g.lineTo(x + r * Math.cos(k * Math.PI / 3), y + r * Math.sin(k * Math.PI / 3)); g.closePath(); g.fill(); g.strokeStyle = 'rgba(30,20,10,.5)'; g.lineWidth = 2; g.stroke(); };
    const hc = ['#c9b25a', '#5d8f3e', '#3f6fa8', '#9a6b3e', '#d8d2c0'];
    for (let r = 0; r < 4; r++) for (let q = 0; q < 5; q++) hex(560 + q * 52 + (r % 2) * 26, 150 + r * 45, 28, hc[(r * 3 + q) % 5]);
    const pts = []; for (let k = 0; k < 34; k++) { const t = k / 33; pts.push([90 + t * 400 + Math.sin(t * 9) * 40, 560 - t * 420 + Math.cos(t * 7) * 50]); }
    pts.forEach(([x, y], k) => { g.fillStyle = ['#f2e6c4', '#d9534f', '#f2e6c4', '#4f86c6', '#f2e6c4', '#f2c14e'][k % 6]; g.fillRect(x - 15, y - 15, 30, 30); g.strokeStyle = '#3a2a18'; g.lineWidth = 2; g.strokeRect(x - 15, y - 15, 30, 30); });
    g.fillStyle = '#f4e7c3'; g.font = 'italic 700 46px Georgia, serif'; g.textAlign = 'center'; g.fillText('North Star', 690, 470); g.font = '600 22px Georgia, serif'; g.fillText('a game of journeys through the snow', 690, 505);
  }), { roughness: 0.6 }); board.position.y = 0.004; G.add(board);
  const piece = (x, z, c) => { const m = std({ color: c, roughness: 0.4, emissive: new THREE.Color(c).multiplyScalar(0.15) }); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.011, 0.02, 12), m); b.position.set(x, 0.015, z); G.add(b); const h = new THREE.Mesh(new THREE.SphereGeometry(0.008, 12, 8), m); h.position.set(x, 0.03, z); G.add(h); };
  piece(-0.12, 0.08, 0xd9534f); piece(-0.09, 0.05, 0x4f86c6); piece(-0.05, 0.02, 0xf2c14e); piece(-0.1, -0.02, 0x5aa05a);
  for (let i = 0; i < 6; i++) { const c = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.002, 0.08), std({ color: i % 2 ? 0xe9dcc0 : 0xe2d2b0, roughness: 0.7 })); c.position.set(0.2, 0.006 + i * 0.0022, 0.12); c.rotation.y = 0.15 + i * 0.02; G.add(c); }
  const die = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.02, 0.02), std({ color: 0xfaf7ef, roughness: 0.3 })); die.position.set(0.06, 0.014, 0.13); die.rotation.y = 0.5; G.add(die);
  return { g: G, say: 'A board game – North Star, a game of journeys through the snow' };
}
// 3 · the green velvet book "Hope · Whispers" from the hall's bookcase
function hopeBook() {
  const G = new THREE.Group(), W = 0.23, H = 0.3, T = 0.04;
  const cover = cv(460, 600, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#48895b'); gr.addColorStop(0.52, '#2b6943'); gr.addColorStop(1, '#17462e'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '255,255,255' : '0,0,0'},${Math.random() * 0.05})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }   // velvet pile
    const gilt = g.createLinearGradient(0, 0, w, h); gilt.addColorStop(0, '#947044'); gilt.addColorStop(0.35, '#d8ae6d'); gilt.addColorStop(0.62, '#ffdc99'); gilt.addColorStop(1, '#a37442');
    g.strokeStyle = gilt; g.lineWidth = 8; g.strokeRect(26, 26, w - 52, h - 52); g.lineWidth = 2; g.strokeRect(40, 40, w - 80, h - 80);
    g.fillStyle = gilt; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `italic 400 120px ${SCRIPT}`; g.fillText('Hope', w / 2, h * 0.42); g.font = '600 34px Georgia, serif'; g.fillText('W H I S P E R S', w / 2, h * 0.6);
    g.beginPath(); g.arc(w / 2, h * 0.75, 10, 0, 7); g.fill();
  });
  const velvet = std({ color: 0x245c3a, roughness: 0.95, emissive: 0x08200f }), pages = std({ color: 0xf1e8d2, roughness: 0.9, emissive: 0x3a362c });
  const book = new THREE.Mesh(new THREE.BoxGeometry(W, T, H), [pages, velvet, std({ map: cover, roughness: 0.92, emissive: 0x0a2a14, emissiveIntensity: 0.6 }), velvet, pages, pages]);
  book.position.y = T / 2; book.rotation.y = -0.18; G.add(book);
  const ribbon = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.002, 0.06), std({ color: 0xd8ae6d, metalness: 0.6, roughness: 0.35 })); ribbon.position.set(0.02, 0.004, H / 2 + 0.02); ribbon.rotation.y = -0.18; G.add(ribbon);
  return { g: G, say: 'The green velvet book Hope · Whispers' };
}
// 4 · soft towels, folded and stacked
function towels() {
  const G = new THREE.Group(), cols = [0xa89070, 0x9c8565, 0xb8a282];   /* warm taupe, like the photo */
  const terry = c => { const t = cv(64, 64, (g) => { g.fillStyle = '#' + new THREE.Color(c).getHexString(); g.fillRect(0, 0, 64, 64); for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '255,250,240' : '60,45,25'},.22)`; g.fillRect(Math.random() * 64, Math.random() * 64, 2, 2); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(5, 4); return std({ map: t, roughness: 1, envMapIntensity: 0.2 }); };
  let y = 0;
  [[0.46, 0.3, 0.05], [0.42, 0.27, 0.045], [0.36, 0.22, 0.04]].forEach(([w, d, h], i) => {
    const m = terry(cols[i]), body = new THREE.Mesh(new THREE.BoxGeometry(w - h, h, d), m); body.position.set(-h / 2, y + h / 2, 0); G.add(body);
    const roll = new THREE.Mesh(new THREE.CylinderGeometry(h / 2, h / 2, d, 20), m); roll.rotation.x = Math.PI / 2; roll.position.set(w / 2 - h, y + h / 2, 0); G.add(roll);
    for (const off of [0.32, 0.38]) { const band = new THREE.Mesh(new THREE.BoxGeometry(0.012, h * 1.01, d * 1.01), std({ color: new THREE.Color(cols[i]).multiplyScalar(0.88), roughness: 1 })); band.position.set(-w / 2 + w * off, y + h / 2, 0); G.add(band); }
    y += h;
  });
  G.rotation.y = 0.08;
  return { g: G, say: 'Soft towels – for a slow morning' };
}
// 5 · two champagne glasses, a gold rim on each
function glasses() {
  const G = new THREE.Group();
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xe8efe9, roughness: 0.03, transmission: 0.0, transparent: true, opacity: 0.5, envMap: env, envMapIntensity: 1.8, side: THREE.DoubleSide, depthWrite: false });
  const gold = std({ color: 0xe6bd5c, metalness: 0.95, roughness: 0.2, emissive: 0x3a2808 });
  const prof = [[0, 0], [0.032, 0], [0.033, 0.003], [0.004, 0.008], [0.0035, 0.1], [0.008, 0.106], [0.022, 0.13], [0.027, 0.17], [0.028, 0.215], [0.027, 0.215]].map(([x, y]) => new THREE.Vector2(x, y));
  for (const [x, z, r] of [[-0.06, 0.02, -0.15], [0.06, -0.02, 0.2]]) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.z = r * 0.25; G.add(g);
    g.add(new THREE.Mesh(new THREE.LatheGeometry(prof, 40), glass));
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.0275, 0.0012, 6, 40), gold); rim.rotation.x = Math.PI / 2; rim.position.y = 0.215; g.add(rim);
  }
  const bow = new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.004, 8, 24), gold); bow.position.set(0, 0.09, 0); bow.rotation.y = Math.PI / 2; G.add(bow);
  return { g: G, say: 'Two champagne glasses – one is for you' };
}
// 6 · a scented candle in a glass jar, burning
let flame = null;
function candle() {
  const G = new THREE.Group();
  const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.11, 40, 1, true), new THREE.MeshPhysicalMaterial({ color: 0xd9e2dc, roughness: 0.08, transparent: true, opacity: 0.35, envMap: env, envMapIntensity: 1.3, side: THREE.DoubleSide, depthWrite: false })); jar.position.y = 0.055; G.add(jar);
  const wax = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.085, 40), std({ color: 0xf3ead6, roughness: 0.6, emissive: 0xffd8a0, emissiveIntensity: 0.25 })); wax.position.y = 0.043; G.add(wax);
  const label = new THREE.Mesh(new THREE.CylinderGeometry(0.0605, 0.0605, 0.045, 40, 1, true, -0.9, 1.8), std({ map: cv(256, 96, (g, w, h) => { g.fillStyle = '#f7f1e3'; g.fillRect(0, 0, w, h); g.strokeStyle = '#b9925a'; g.lineWidth = 3; g.strokeRect(6, 6, w - 12, h - 12); g.fillStyle = '#5a4524'; g.textAlign = 'center'; g.font = 'italic 600 30px Georgia, serif'; g.fillText('Winter Spruce', w / 2, 46); g.font = '500 16px Georgia, serif'; g.fillText('SCENTED CANDLE', w / 2, 74); }), roughness: 0.7 }));
  label.position.y = 0.05; label.rotation.y = Math.PI / 2; G.add(label);
  const wick = new THREE.Mesh(new THREE.CylinderGeometry(0.0012, 0.0012, 0.012, 6), std({ color: 0x222222 })); wick.position.y = 0.091; G.add(wick);
  flame = new THREE.Mesh(new THREE.SphereGeometry(0.008, 12, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.6, 0.6), toneMapped: false })); flame.scale.set(1, 2.1, 1); flame.position.y = 0.106; G.add(flame);
  const light = new THREE.PointLight(0xffb060, 0.6, 1.2, 1.6); light.position.y = 0.13; G.add(light); flame.userData.light = light;
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.063, 0.063, 0.012, 40), std({ color: 0xc9a25c, metalness: 0.85, roughness: 0.3 })); lid.position.set(0.15, 0.006, 0.05); G.add(lid);
  G.position.x = -0.05;
  return { g: G, say: 'A scented candle – Winter Spruce' };
}
// 7 · a gift card: a year free of dishes
function giftCard() {
  const G = new THREE.Group();
  const card = flat(0.27, 0.17, cv(810, 510, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#fbf6ea'); gr.addColorStop(1, '#efe3c6'); g.fillStyle = gr; g.beginPath(); g.roundRect(0, 0, w, h, 30); g.fill();
    g.strokeStyle = '#c99a3e'; g.lineWidth = 8; g.beginPath(); g.roundRect(18, 18, w - 36, h - 36, 22); g.stroke();
    g.fillStyle = '#9a6b1c'; g.textAlign = 'center'; g.font = '700 34px Georgia, serif'; g.fillText('G I F T   C A R D', w / 2, 92);
    g.fillStyle = '#3a2a14'; g.font = `italic 400 76px ${SCRIPT}`; g.fillText('A year free of dishes', w / 2, 220);
    g.font = '500 28px Georgia, serif'; g.fillStyle = '#5a4524'; g.fillText('Valid for 365 days · not a single plate to wash', w / 2, 300);
    g.fillText('To: you    From: Santa', w / 2, 350);
    // a little dish brush and a plate
    g.fillStyle = '#e8e2d4'; g.beginPath(); g.arc(150, 420, 46, 0, 7); g.fill(); g.strokeStyle = '#c9b48a'; g.lineWidth = 4; g.beginPath(); g.arc(150, 420, 30, 0, 7); g.stroke();
    g.save(); g.translate(660, 420); g.rotate(-0.5); g.fillStyle = '#4fae96'; g.fillRect(-8, -60, 16, 80); g.beginPath(); g.ellipse(0, -76, 26, 18, 0, 0, 7); g.fill(); g.fillStyle = '#fbfbf6'; for (let i = -3; i <= 3; i++) g.fillRect(i * 7 - 2, -104, 4, 18); g.restore();
  }), { roughness: 0.5, metalness: 0.05 });
  card.position.y = 0.012; card.rotation.z = 0.08; G.add(card);
  const env1 = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.006, 0.19), std({ color: 0x9e1c22, roughness: 0.7 })); env1.position.set(0.02, 0.003, -0.01); env1.rotation.y = -0.12; G.add(env1);
  return { g: G, say: 'A gift card – a year free of dishes' };
}
// 8 · a handwritten note: "My favorite song"
function note() {
  const G = new THREE.Group();
  const paper = flat(0.25, 0.18, cv(750, 540, (g, w, h) => {
    g.fillStyle = '#fbf6e9'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(120,150,190,.35)'; g.lineWidth = 2; for (let y = 110; y < h; y += 60) { g.beginPath(); g.moveTo(30, y); g.lineTo(w - 30, y); g.stroke(); }
    g.strokeStyle = 'rgba(200,90,90,.35)'; g.beginPath(); g.moveTo(80, 0); g.lineTo(80, h); g.stroke();
    g.fillStyle = '#14214a'; g.strokeStyle = '#14214a'; g.lineWidth = 2.5; g.font = `italic 600 104px ${SCRIPT}`; g.textAlign = 'center'; g.fillText('My favorite song', w / 2 + 20, 280); g.strokeText('My favorite song', w / 2 + 20, 280);
    g.font = '64px serif'; g.fillText('♪', 150, 430); g.fillText('♫', 610, 150);
    g.strokeStyle = '#1f2f5a'; g.lineWidth = 3; g.beginPath(); g.moveTo(260, 320); g.bezierCurveTo(360, 345, 500, 300, 560, 330); g.stroke();
  }), { roughness: 0.85 });
  paper.position.y = 0.006; paper.rotation.z = -0.1; G.add(paper);
  const pen = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.14, 10), std({ color: 0x1b1b22, roughness: 0.3, metalness: 0.4 })); pen.rotation.z = Math.PI / 2; pen.rotation.y = 0.5; pen.position.set(0.1, 0.008, 0.12); G.add(pen);
  return { g: G, say: 'A handwritten note: My favorite song' };
}

const MAKERS = [blocks, boardGame, hopeBook, towels, glasses, candle, giftCard, note];
let group = null, made = [], cur = -1;
export function attach(parent, envMap, y) { env = envMap || null; group = new THREE.Group(); group.name = 'Gift_Contents'; group.position.y = y; parent.add(group); }
export function choose(k) {   // k: which present (0–7); without k one at random, never the same twice running
  if (!group) return null;
  if (k === undefined) { do { k = Math.floor(Math.random() * MAKERS.length); } while (k === cur && MAKERS.length > 1); }
  if (!made[k]) { made[k] = MAKERS[k](); group.add(made[k].g); }
  made.forEach((m, i) => { if (m) m.g.visible = i === k; }); cur = k; group.visible = true;
  return made[k].say;
}
export function hide() { if (group) group.visible = false; }
export const current = () => cur;
export function tick(t) { if (flame && group && group.visible && made[5] && made[5].g.visible) { const f = 1 + 0.12 * Math.sin(t * 13) + 0.08 * Math.sin(t * 7.3); flame.scale.set(1, 2.1 * f, 1); flame.userData.light.intensity = 0.5 * f; } }
