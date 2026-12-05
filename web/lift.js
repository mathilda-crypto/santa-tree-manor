// The lift behind the middle doors under the balcony (styled after Olive-Manor-Elevator-3D.html) and Santa's private
// gift room below (the photo room from thesantatree.com, st/giftroom/*.webp). The lift comes out of the green south wall
// of the gift room. Step in, press the button, the doors close and the cabin goes slowly down; the same way back up.
import * as THREE from 'three';

const CAB = { x0: -1.15, x1: 1.15, front: -10.34, back: -12.85, h: 2.8 };
const DROP = 6.5;                                 // metres the cabin travels
let app = null, cabin = null, slideL = null, slideR = null, cabin2 = null, slideL2 = null, slideR2 = null;
// 5 Dec: the lift also stops upstairs (a second cabin behind the balcony's middle doors) and on the roof
export const UP = { dz: -2.38, y: 3.6 };   // the upstairs cabin: the same cabin, further back and one floor up
let panel = null, dest = null, from = 0;
let state = 'idle', t = 0, dy = 0, slide = 0, slideTarget = 0, slide2 = 0, slide2Target = 0;   // slide: 0 = cabin doors open, 1 = closed
let gift = null, giftLeaves = null, giftOpen = 0, giftOpenTarget = 0;

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
// olive panel with a double brass border, as in the elevator drawing
const olivePanel = (w = 512, h = 512) => canvasTex(w, h, (g, W, H) => {
  const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#716747'); gr.addColorStop(0.46, '#4e492d'); gr.addColorStop(1, '#3a3622');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.strokeStyle = '#8e7948'; g.lineWidth = 8; g.strokeRect(4, 4, W - 8, H - 8);
  const ix = W * 0.11, iy = H * 0.1;
  g.strokeStyle = '#ab8a48'; g.lineWidth = 5; g.strokeRect(ix, iy, W - 2 * ix, H - 2 * iy);
  g.lineWidth = 2; g.strokeRect(ix + 9, iy + 9, W - 2 * ix - 18, H - 2 * iy - 18);
  const r = g.createRadialGradient(W / 2, H / 2, 10, W / 2, H / 2, W * 0.6); r.addColorStop(0, 'rgba(255,240,200,.06)'); r.addColorStop(1, 'rgba(0,0,0,.18)');
  g.fillStyle = r; g.fillRect(0, 0, W, H);
});
const parquet = () => canvasTex(512, 512, (g, W) => {
  for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) {
    const odd = (i + j) % 2, tone = 96 + ((i * 7 + j * 13) % 5) * 7;
    g.fillStyle = `rgb(${tone + 14},${tone - 30},${tone - 62})`; g.fillRect(i * 32, j * 32, 32, 32);
    g.strokeStyle = 'rgba(40,24,12,.5)'; g.lineWidth = 1.2;
    for (let k = 1; k < 4; k++) { g.beginPath(); if (odd) { g.moveTo(i * 32 + k * 8, j * 32); g.lineTo(i * 32 + k * 8, j * 32 + 32); } else { g.moveTo(i * 32, j * 32 + k * 8); g.lineTo(i * 32 + 32, j * 32 + k * 8); } g.stroke(); }
  }
});

// ---- 5 Dec: the gold note in the box under the seat, the word bubbles from the lamp, the olive light under the doors
const drawers = [], bubbleSets = []; let doorGlows = [], noteEl = null;
function noteTexture() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 600; const g = c.getContext('2d');
  g.fillStyle = '#fbf5e6'; g.fillRect(0, 0, 1024, 600); g.strokeStyle = '#c9a24e'; g.lineWidth = 10; g.strokeRect(22, 22, 980, 556);
  const gr = g.createLinearGradient(0, 200, 0, 420); gr.addColorStop(0, '#f3d27a'); gr.addColorStop(0.5, '#b8862b'); gr.addColorStop(1, '#e9c46a');
  g.fillStyle = gr; g.textAlign = 'center'; g.font = 'italic 92px "Snell Roundhand","Brush Script MT","Segoe Script",cursive';
  g.fillText('Imagination takes', 512, 270); g.fillText('you everywhere', 512, 390);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function wordTexture(word) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  const gr = g.createRadialGradient(100, 90, 10, 128, 128, 124); gr.addColorStop(0, 'rgba(255,255,255,.35)'); gr.addColorStop(0.7, 'rgba(210,235,255,.12)'); gr.addColorStop(0.93, 'rgba(240,250,255,.75)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fill();
  g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.ellipse(88, 70, 26, 12, -0.6, 0, 7); g.fill();
  g.fillStyle = '#d9b25a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `italic 600 ${word.length > 8 ? 34 : 42}px Georgia, serif`; g.fillText(word, 128, 132);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const WORDS = ['Imagination', 'Wonder', 'Vision'];
function addWordBubbles(group, cz) {
  const tex = WORDS.map(wordTexture), set = [];
  for (let i = 0; i < 9; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex[i % 3], transparent: true, depthWrite: false, toneMapped: false })); sp.visible = false; group.add(sp);
    set.push({ sp, life: -i * 0.9, cz }); }
  bubbleSets.push(set);
}
function tickBubbles(dt) {
  for (const set of bubbleSets) for (const b of set) {
    b.life += dt; if (b.life < 0) continue;
    const T = 6.5; if (b.life > T || !b.x) { if (b.life > T) b.life = 0; b.x = (Math.random() - 0.5) * 0.6; b.z = b.cz + 0.2 + (Math.random() - 0.5) * 0.4; b.s = 0.14 + Math.random() * 0.08; b.ph = Math.random() * 6; }
    const u = b.life / T, y = CAB.h - 0.15 - u * (CAB.h - 0.5);
    b.sp.position.set(b.x + Math.sin(b.life * 1.3 + b.ph) * 0.12, y, b.z + Math.cos(b.life * 1.1 + b.ph) * 0.06);
    const s = b.s * Math.min(1, b.life * 2); b.sp.scale.set(s, s, 1); b.sp.material.opacity = Math.min(1, b.life * 1.5) * (u > 0.85 ? (1 - u) / 0.15 : 1); b.sp.visible = true;
  }
}
function glowAt(scene, x, z, y) {
  const k = document.createElement('canvas'); k.width = 256; k.height = 128; const q = k.getContext('2d'), gr = q.createRadialGradient(128, 0, 4, 128, 0, 128);
  gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = gr; q.fillRect(0, 0, 256, 128);
  const col = new THREE.Color(0.62, 0.78, 0.28);
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.3), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(k), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: col }));
  pool.rotation.x = -Math.PI / 2; pool.position.set(x, y + 0.012, z + 0.65); scene.add(pool);
  const line = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.035), new THREE.MeshBasicMaterial({ color: col.clone().multiplyScalar(1.8), toneMapped: false })); line.position.set(x, y + 0.02, z + 0.03); scene.add(line);
  const light = new THREE.PointLight(0x9fc84a, 1.4, 4, 1.6); light.position.set(x, y + 0.4, z + 0.6); scene.add(light);
  return { pool, light, line };
}
// a click on the box under the seat opens it (and shows the card up close); again closes it
export function handleClick(ray) {
  if (!drawers.length) return null;
  for (const d of drawers) { const hits = []; d.g.traverse(m => { if (m.isMesh && m.name === 'drawerFront') hits.push(m); });
    const h = ray.intersectObjects(hits, false)[0]; if (!h || h.distance > 4) continue;
    d.target = d.target ? 0 : 1; if (d.target) showNote(); return d.target ? 'The box under the seat opens…' : 'The box closes';
  }
  return null;
}
function showNote() {
  if (!noteEl) { noteEl = document.createElement('div'); noteEl.className = 'lift-note'; noteEl.innerHTML = '<p>Imagination takes<br>you everywhere</p>';
    const st = document.createElement('style'); st.textContent = '.lift-note{position:fixed;left:50%;top:44%;transform:translate(-50%,-50%) scale(.96);z-index:7;background:#fbf5e6;border:3px solid #c9a24e;border-radius:6px;padding:28px 46px;box-shadow:0 18px 50px #0007;opacity:0;transition:opacity .8s,transform .8s;pointer-events:auto;cursor:pointer}.lift-note.on{opacity:1;transform:translate(-50%,-50%) scale(1)}.lift-note p{margin:0;font:italic 46px "Snell Roundhand","Brush Script MT","Segoe Script",cursive;line-height:1.25;text-align:center;background:linear-gradient(180deg,#f3d27a,#a87a22 55%,#e9c46a);-webkit-background-clip:text;background-clip:text;color:transparent}';
    document.head.appendChild(st); document.body.appendChild(noteEl); noteEl.onclick = () => noteEl.classList.remove('on'); }
  noteEl.classList.add('on'); clearTimeout(noteEl._t); noteEl._t = setTimeout(() => noteEl.classList.remove('on'), 6000);
}
export function hallReady(a) {
  app = a; const env = a.env;
  cabin = new THREE.Group(); a.scene.add(cabin);
  const wall = new THREE.MeshStandardMaterial({ map: olivePanel(), roughness: 0.6, emissive: 0x2a2614, emissiveMap: null });
  const plain = new THREE.MeshStandardMaterial({ color: 0x4e492d, roughness: 0.6, emissive: 0x1d1b0f });
  const brass = new THREE.MeshStandardMaterial({ color: 0xd4ad5c, metalness: 0.9, roughness: 0.28, envMap: env, emissive: 0x2a1a06 });
  const velvet = new THREE.MeshPhysicalMaterial({ color: 0x82713f, roughness: 0.8, sheen: 1, sheenColor: new THREE.Color(0.9, 0.8, 0.45), emissive: 0x1f1b0c });
  const floorM = new THREE.MeshStandardMaterial({ map: parquet(), roughness: 0.5, emissive: 0x1e1208 });
  const W = CAB.x1 - CAB.x0, D = CAB.front - CAB.back, cz = (CAB.front + CAB.back) / 2;
  const plane = (w, h, m, x, y, z, ry = 0, rx = 0) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.position.set(x, y, z); p.rotation.set(rx, ry, 0); cabin.add(p); return p; };
  plane(W, CAB.h, wall, 0, CAB.h / 2, CAB.back);                                   // back wall
  plane(D, CAB.h, wall, CAB.x0, CAB.h / 2, cz, Math.PI / 2);                       // left
  plane(D, CAB.h, wall, CAB.x1, CAB.h / 2, cz, -Math.PI / 2);                      // right
  plane(W, D, floorM, 0, 0.003, cz, 0, -Math.PI / 2);                               // floor
  plane(W, D, plain, 0, CAB.h, cz, 0, Math.PI / 2);                                 // ceiling
  const lamp = new THREE.Mesh(new THREE.CircleGeometry(0.42, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 2.1, 1.5), toneMapped: false }));
  lamp.rotation.x = Math.PI / 2; lamp.position.set(0, CAB.h - 0.01, cz + 0.2); lamp.scale.set(1, 0.75, 1); cabin.add(lamp);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.025, 8, 40), brass); ring.rotation.x = Math.PI / 2; ring.scale.set(1, 0.75, 1); ring.position.copy(lamp.position); cabin.add(ring);
  const light = new THREE.PointLight(0xffe2b0, 3.2, 5, 1.6); light.position.set(0, CAB.h - 0.4, cz); cabin.add(light);
  // velvet bench along the back and brass handrails
  const bx = (w, h, d, m, x, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); cabin.add(b); return b; };
  bx(W - 0.3, 0.12, 0.5, velvet, 0, 0.5, CAB.back + 0.3); bx(W - 0.3, 0.5, 0.1, velvet, 0, 0.82, CAB.back + 0.06);
  bx(W - 0.3, 0.44, 0.44, plain, 0, 0.22, CAB.back + 0.27);
  for (const s of [-1, 1]) { bx(0.04, 0.05, D - 0.6, brass, s * (W / 2 - 0.08), 1.0, cz); bx(W - 0.1, 0.06, 0.04, brass, 0, CAB.h - 0.06, CAB.front - 0.06); }
  // the cabin's own sliding doors (olive, brass edges), just behind the hall doorway
  const leaf = new THREE.MeshStandardMaterial({ map: olivePanel(256, 512), roughness: 0.55, emissive: 0x24200f });
  let nLeaf = 0; const mkLeaf = () => { const g = new THREE.Group(); g.name = nLeaf++ ? 'slideR' : 'slideL'; const p = new THREE.Mesh(new THREE.BoxGeometry(1.16, 2.74, 0.04), leaf); p.position.y = 1.37; g.add(p);
    for (const e of [-0.57, 0.57]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.02, 2.74, 0.05), brass); b.position.set(e, 1.37, 0); g.add(b); } cabin.add(g); return g; };
  slideL = mkLeaf(); slideR = mkLeaf(); slideL.position.z = slideR.position.z = CAB.front - 0.05;
  // 5 Dec: the box under the seat opens: a drawer slides out with a card in gold handwriting
  { const dr = new THREE.Group(); dr.name = 'seatDrawer'; dr.position.set(0, 0, CAB.back + 0.27); cabin.add(dr);
    const front = new THREE.Mesh(new THREE.BoxGeometry(W - 0.36, 0.36, 0.03), plain); front.position.set(0, 0.22, 0.235); front.name = 'drawerFront'; dr.add(front);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 8), brass); knob.position.set(0, 0.24, 0.26); knob.name = 'drawerFront'; dr.add(knob);
    const tray = new THREE.Mesh(new THREE.BoxGeometry(W - 0.4, 0.02, 0.4), plain); tray.position.set(0, 0.06, 0.03); dr.add(tray);
    const card = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.3), new THREE.MeshBasicMaterial({ map: noteTexture(), toneMapped: false })); card.rotation.x = -Math.PI / 2; card.position.set(0, 0.075, 0.03); card.name = 'drawerFront'; dr.add(card); }
  cabin2 = cabin.clone(true); cabin2.position.set(0, UP.y, UP.dz); a.scene.add(cabin2);
  for (const c of [cabin, cabin2]) { drawers.push({ g: c.getObjectByName('seatDrawer'), open: 0, target: 0 }); addWordBubbles(c, cz); }
  doorGlows = [glowAt(a.scene, 0, -10.175 + 0.02, 0), glowAt(a.scene, 0, -12.555 + 0.02, UP.y)];   // olive green light under the lift doors
  slideL2 = cabin2.getObjectByName('slideL'); slideR2 = cabin2.getObjectByName('slideR');
  setSlide(0);
  buildGiftRoom();
}
function setSlide(v, v2 = v) { if (!slideL) return; slideL.position.x = -0.58 - 1.12 * (1 - v); slideR.position.x = 0.58 + 1.12 * (1 - v);
  if (slideL2) { slideL2.position.x = -0.58 - 1.12 * (1 - v2); slideR2.position.x = 0.58 + 1.12 * (1 - v2); } }

// ------------------------------------------------------------------ Santa's private gift room (photo room)
function buildGiftRoom() {
  gift = new THREE.Scene(); gift.background = new THREE.Color(0x151a12);
  const R = 2, PW = 2 * R, PH = PW * 941 / 1672, loader = new THREE.TextureLoader();
  const wall = (file, rotY) => {
    const m = new THREE.MeshBasicMaterial({ toneMapped: false, color: 0xffffff });
    loader.load('st/giftroom/' + file, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; m.map = t; m.needsUpdate = true; });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), m);
    p.position.set(Math.sin(rotY) * -R, 0, Math.cos(rotY) * -R); p.rotation.y = rotY; gift.add(p); return p;
  };
  const north = wall('north.webp', 0), west = wall('west.webp', Math.PI / 2); const south = wall('south_lift.webp', Math.PI); const east = wall('east.webp', -Math.PI / 2);
  // 5 Dec: things to open, as on thesantatree.com (hatch.js): the present on the table, the drawers, the two tall cabinets.
  // Spots in % of the photo: [kind, left, top, width, height]
  const HOT = { north: [['present', 42.8, 51, 9, 14]],
    east: [['drawer', 21.5, 69, 18, 6], ['drawer', 42, 69, 16, 6], ['drawer', 61, 69, 18, 6], ['cabinet', 42.2, 17.5, 16, 49.5]],
    west: [['drawer', 23.6, 68.5, 17.7, 6.5], ['drawer', 44, 68.5, 15, 6.5], ['drawer', 61.6, 68.5, 17.4, 6.5], ['arcade', 43, 19, 16, 48]] };
  const hm = new THREE.MeshBasicMaterial({ visible: false });
  for (const [name, w] of [['north', north], ['east', east], ['west', west]]) for (const [kind, l, tp, ww, hh] of HOT[name]) {
    const h = new THREE.Mesh(new THREE.PlaneGeometry(ww / 100 * PW, hh / 100 * PH), hm);
    h.position.set((l + ww / 2) / 100 * PW - PW / 2, PH / 2 - (tp + hh / 2) / 100 * PH, 0.01); h.userData.open = kind; w.add(h); giftHits.push(h);
  }
  // fill above and below the photos: green panelled ceiling, warm carpet
  const cap = (c, y, rx) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(PW, PW), new THREE.MeshBasicMaterial({ color: c, toneMapped: false })); p.rotation.x = rx; p.position.y = y; gift.add(p); };
  cap(0x252c1b, PH / 2, Math.PI / 2); cap(0xc2ad8a, -PH / 2, -Math.PI / 2);
  // the lift doors in the green south wall (photo pixels 668–1004 × 330–742 of 1672 × 941)
  const px = (x, y) => new THREE.Vector3((x / 1672 - 0.5) * PW, (0.5 - y / 941) * PH, 0.004);
  const a = px(668, 330), b = px(1004, 742), lw = (b.x - a.x) / 2, lh = a.y - b.y;
  const leafTex = olivePanel(256, 512);
  giftLeaves = [0, 1].map(k => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(lw, lh), new THREE.MeshBasicMaterial({ map: leafTex, toneMapped: false, color: new THREE.Color(0.86, 0.84, 0.8) }));
    m.position.set(a.x + lw / 2 + k * lw, (a.y + b.y) / 2, 0.004); south.add(m); m.userData.home = m.position.x; m.userData.dir = k ? 1 : -1;
    const edge = new THREE.Mesh(new THREE.PlaneGeometry(0.012, lh), new THREE.MeshBasicMaterial({ color: 0xc9a456, toneMapped: false })); edge.position.set(k ? -lw / 2 + 0.006 : lw / 2 - 0.006, 0, 0.001); m.add(edge);
    return m;
  });
}
export const giftScene = () => gift;
// ------------------------------------------------------------------ opening things in the gift room (closed → opening → open)
const giftHits = [];
const OPENTX = { present: ['Open the present', 'A golden toothbrush and toothpaste'], drawer: ['Open the drawer', 'More presents, waiting for Christmas Eve'],
  cabinet: ['Open the cabinet', 'Santa’s own things: his cherry-red guitar, and his skis and boots for the holidays'], arcade: ['Open the cabinet', 'The North Star Arcade – Santa’s own game machine, for the days after Christmas'] };
let giftUI = null, giftTimers = [];
export function giftClick(ray) {
  if (giftUI) return true;
  const h = ray.intersectObjects(giftHits, false)[0]; if (!h) return false;
  openThing(h.object.userData.open); return true;
}
export const giftBusy = () => !!giftUI;
function openThing(kind) {
  if (!document.getElementById('grgCss')) { const st = document.createElement('style'); st.id = 'grgCss'; st.textContent = `
    .grg{position:fixed;inset:0;z-index:8;display:flex;flex-direction:column;align-items:center;justify-content:center;background:rgba(10,12,8,.72);opacity:0;transition:opacity .4s;cursor:pointer;padding:16px}
    .grg.on{opacity:1}.grg .box{position:relative;width:min(84vw,70vh);max-width:720px}.grg.cabinet .box,.grg.arcade .box{width:min(78vw,46vh)}.grg.present .box{width:min(80vw,58vh)}
    .grg img{display:block;width:100%;border-radius:8px;box-shadow:0 14px 40px #000b}.grg img+img{position:absolute;inset:0}
    .grg img{opacity:0;transition:opacity .45s ease}.grg img.on{opacity:1}
    .grg p{margin:16px 0 0;max-width:min(84vw,620px);text-align:center;color:#f6ecd6;font:italic 19px/1.4 Georgia,serif;opacity:0;transition:opacity .6s}.grg.done p{opacity:1}
    .grg button{position:absolute;top:14px;right:14px;min-width:44px;min-height:44px;border-radius:22px;font-size:22px}`; document.head.appendChild(st); }
  giftUI = document.createElement('div'); giftUI.className = 'grg ' + kind; giftUI.setAttribute('role', 'dialog'); giftUI.setAttribute('aria-label', OPENTX[kind][0]);
  giftUI.innerHTML = `<div class="box">${[1, 2, 3].map(n => `<img alt="" src="st/giftroom/${kind}${n}.webp"${n === 1 ? ' class="on"' : ''}>`).join('')}</div><p>${OPENTX[kind][1]}</p><button type="button" aria-label="Close">×</button>`;
  document.body.appendChild(giftUI); requestAnimationFrame(() => giftUI && giftUI.classList.add('on'));
  const im = giftUI.querySelectorAll('img'), reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const step = (i, ms) => giftTimers.push(setTimeout(() => { im[i - 1].classList.remove('on'); im[i].classList.add('on'); }, ms));
  if (reduce) { im[0].classList.remove('on'); im[2].classList.add('on'); giftUI.classList.add('done'); }
  else { step(1, kind === 'drawer' ? 800 : 900); step(2, kind === 'drawer' ? 1700 : 2000); giftTimers.push(setTimeout(() => giftUI && giftUI.classList.add('done'), 2300)); }
  const close = () => {
    if (!giftUI) return; giftTimers.forEach(clearTimeout); giftTimers = [];
    const g = giftUI; giftUI = null; g.classList.remove('on'); setTimeout(() => g.remove(), 400);
  };
  giftUI.addEventListener('click', close);
  if (kind === 'arcade') giftTimers.push(setTimeout(() => giftUI && arcadeLive(giftUI.querySelector('.box')), reduce ? 0 : 2200));
  const esc = e => { if (e.key === 'Escape') { close(); removeEventListener('keydown', esc); } }; addEventListener('keydown', esc);
}

// ------------------------------------------------------------------ walking in and out
// can the visitor stand here? (inside the cabin, or in the doorway while the hall doors are open)
export function allows(x, z, doorOpen) {
  if (state !== 'idle' && state !== 'in') return null;
  if (Math.abs(x) > 0.85) return null;
  if (z < CAB.front - 0.05 && z > CAB.back + 0.75) return true;                  // in the cabin (in front of the bench)
  if (z <= -9.4 && z >= CAB.front - 0.05) return doorOpen > 0.6 && slide < 0.1;     // the doorway
  return null;
}
// upstairs: in the cabin behind the balcony's middle doors, or in that doorway
export function allowsUp(x, z, doorOpen) {
  if (state !== 'idle' && state !== 'in') return null;
  if (Math.abs(x) > 0.85 || z > -12.0) return null;
  const f = CAB.front + UP.dz, b = CAB.back + UP.dz;
  if (z < f - 0.05 && z > b + 0.75) return true;
  if (z >= f - 0.05) return doorOpen > 0.6 && slide2 < 0.1;
  return false;
}
export const inCabinUp = (x, z) => Math.abs(x) < 1.0 && z < CAB.front + UP.dz - 0.1 && z > CAB.back + UP.dz;
export const inCabin = (x, z) => Math.abs(x) < 1.0 && z < CAB.front - 0.1 && z > CAB.back;
export const away = () => state === 'down' || state === 'gift' || state === 'up';
export const riding = () => state === 'down' || state === 'up';
export const dY = () => dy;

// press the button inside: doors close, the cabin goes down, the gift room
export function goDown() {
  if (state === 'down' || state === 'up') return;
  state = 'down'; t = 0; app.setBusy(true); app.setHint('Going down to Santa’s private gift room…');
}
export function goUp() {
  if (state !== 'gift') return;
  state = 'opening-gift'; t = 0; giftOpenTarget = 1; app.setBusy(true); app.setHint('The lift doors open…');
}
export function stepIn() { app.walkTo(0, -11.3, Math.PI); }
// leave everything as it was (used by Jump to)
export function leave() { state = 'idle'; dy = 0; slide = 0; slideTarget = 0; slide2 = 0; slide2Target = 0; hidePanel(); giftOpen = 0; giftOpenTarget = 0; if (cabin) cabin.position.y = 0; if (cabin2) cabin2.position.y = UP.y; setSlide(0); if (giftLeaves) poseGift(); }
function poseGift() {   // the leaves fold back into the frame, each towards its own side
  giftLeaves.forEach(l => { const w = l.geometry.parameters.width, k = 0.94 * giftOpen; l.scale.x = 1 - k; l.position.x = l.userData.home + l.userData.dir * w * k / 2; });
}

const ease = x => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);
export function tick(dt) {
  if (!cabin) return;
  tickBubbles(dt);
  for (const d of drawers) { d.open += (d.target - d.open) * Math.min(1, dt * 4); d.g.position.z = CAB.back + 0.27 + d.open * 0.38; }
  { const tw = 0.85 + 0.15 * Math.sin(performance.now() / 700); for (const g of doorGlows) { g.pool.material.opacity = 0.75 * tw; g.light.intensity = 1.4 * tw; } }
  t += dt;
  if (state === 'down') {
    // turn to face the doors, doors close (hall doors too), then a slow ride down with a little sway
    if (t < 1.2) app.faceDoors(dt);
    if (t > 0.9) { slideTarget = 1; app.closeHallDoor(); }
    const r = ease((t - 2.0) / 4.0); dy = -DROP * r + Math.sin(r * Math.PI) * Math.sin(t * 9) * 0.012;
    if (t > 6.2 && t < 99) { t = 100; app.arriveGift(); }
  } else if (state === 'up') {
    const r = ease(t / 4.0); dy = -DROP * (1 - r) + Math.sin(r * Math.PI) * Math.sin(t * 9) * 0.012;
    if (t > 4.3) { slideTarget = 0; app.openHallDoor(); }
    if (t > 5.4) { state = 'in'; dy = 0; app.setBusy(false); app.setHint('Back in the hall · walk out through the doors'); }
  } else if (state === 'ride') {   // doors close, a short ride, then (behind a fade) the other cabin
    if (t < 1.0) app.faceDoors(dt, from);
    if (t > 0.6) { if (from) slide2Target = 1; else slideTarget = 1; app.closeHallDoor(from); }
    const r = ease((t - 1.5) / 1.6), sgn = dest === 'roof' || dest === 1 ? 1 : -1; dy = sgn * 0.5 * r + Math.sin(r * Math.PI) * Math.sin(t * 9) * 0.01;
    if (t > 3.1 && t < 99) { t = 100; if (dest === 'roof') app.arriveRoof(); else if (dest === 'gift') app.arriveGift(); else app.arriveFloor(dest); }
  } else if (state === 'arrive') {   // the last bit of the ride, then the doors open
    const r = ease(t / 1.1); dy = (dest ? -0.5 : 0.5) * (1 - r);
    if (t > 0.9) { if (dest) slide2Target = 0; else slideTarget = 0; app.openHallDoor(dest); }
    if (t > 1.8) { state = 'in'; dy = 0; app.setBusy(false); app.setHint(dest ? 'Upstairs · walk out onto the balcony' : 'In the hall · walk out through the doors'); }
  } else if (state === 'opening-gift') {
    if (t > 1.6) { state = 'up-fade'; app.leaveGift(); }
  }
  slide += (slideTarget - slide) * Math.min(1, dt * 2.2); slide2 += (slide2Target - slide2) * Math.min(1, dt * 2.2); setSlide(slide, slide2);
  cabin.position.y = dy; if (cabin2) cabin2.position.y = UP.y + dy;
  giftOpen += (giftOpenTarget - giftOpen) * Math.min(1, dt * 2.4); if (giftLeaves) poseGift();
}
// called by app when the fade into the gift room is done / back in the cabin at the bottom
export function inGift() { state = 'gift'; dy = -DROP; giftOpen = 0; giftOpenTarget = 0; }
export function startUp() { state = 'up'; t = 0; dy = -DROP; slide = 1; slideTarget = 1; giftOpenTarget = 0; }
export function nowIn() { if (state === 'idle') state = 'in'; }
export function nowOut() { if (state === 'in') state = 'idle'; }

// ------------------------------------------------------------------ choosing a floor
const PCSS = `.lift-pick{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:7;background:#2f2b1d;color:#f3e6c4;border:2px solid #b8924c;border-radius:14px;padding:16px 18px 18px;box-shadow:0 18px 50px #000a;width:min(320px,92vw);font-family:Georgia,serif;text-align:center}
.lift-pick h3{margin:0 0 10px;font:italic 600 20px Georgia,serif;color:#f1d48f}.lift-pick .lp-b{display:flex;flex-direction:column;gap:8px}
.lift-pick button{min-height:46px;border-radius:999px;border:1px solid #b8924c;background:#4b4430;color:#f8edd2;font:16px Georgia,serif;cursor:pointer}.lift-pick button:hover{background:#5e5539}
.lift-pick button[disabled]{opacity:.45;cursor:default}.lift-pick .lp-x{background:none;border:0;min-height:0;margin-top:8px;font-size:14px;color:#cbb88d;text-decoration:underline}`;
export function showPanel(level) {
  if (panel) return;
  if (!document.getElementById('liftCss')) { const st = document.createElement('style'); st.id = 'liftCss'; st.textContent = PCSS; document.head.appendChild(st); }
  panel = document.createElement('div'); panel.className = 'lift-pick'; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Choose a floor');
  const here = level ? 1 : 0;
  panel.innerHTML = `<h3>Where to?</h3><div class="lp-b"><button data-d="roof">▲ The roof</button><button data-d="1" ${here === 1 ? 'disabled' : ''}>The balcony floor${here === 1 ? ' (you are here)' : ''}</button><button data-d="0" ${here === 0 ? 'disabled' : ''}>The hall${here === 0 ? ' (you are here)' : ''}</button><button data-d="gift">▼ Santa’s private gift room</button></div><button class="lp-x">Stay here</button>`;
  document.body.appendChild(panel); app.onModal && app.onModal(true);
  panel.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') hidePanel(); });
  panel.addEventListener('pointerdown', e => e.stopPropagation());
  panel.querySelector('.lp-x').onclick = hidePanel;
  panel.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { const d = b.dataset.d; hidePanel(); go(here, d === 'roof' || d === 'gift' ? d : +d); });
  panel.querySelector('button:not([disabled])').focus();
}
function hidePanel() { if (!panel) return; panel.remove(); panel = null; app.onModal && app.onModal(false); }
export const panelOpen = () => !!panel;
function go(here, d) {
  if (d === 'gift' && here === 0) { goDown(); return; }
  from = here; dest = d; state = 'ride'; t = 0; app.setBusy(true);
  app.setHint(d === 'roof' ? 'Up to the roof…' : d === 'gift' ? 'Down to Santa’s private gift room…' : d ? 'Up to the balcony floor…' : 'Down to the hall…');
}
// app: the player is now in the other cabin (behind a fade)
export function arrived(level) { state = 'arrive'; t = 0; dest = level; if (level) { slide2 = 1; slide2Target = 1; } else { slide = 1; slideTarget = 1; } dy = level ? -0.5 : 0.5; }
// app: back from the roof, into the hall cabin
export function backFromRoof() { from = 1; arrived(0); app.setBusy(true); }

// ------------------------------------------------------------------ the North Star Arcade comes alive (5 Dec)
// The marquee blinks with chasing bulbs, the stars twinkle and the northern lights shimmer on the screen, the buttons and the
// coin slot glow. Touch one of the red joysticks and Santa's sleigh flies across the screen (the left one sends it left).
const ACSS = `.arc-live{position:absolute;inset:0;pointer-events:none}
.arc-live>*{position:absolute}
.arc-mq{left:30.6%;top:10.3%;width:39.4%;height:10.2%;border-radius:5px;background:radial-gradient(ellipse at 50% 50%,rgba(255,236,170,.55),rgba(255,200,120,0) 70%);mix-blend-mode:screen;animation:arcGlow 1.6s ease-in-out infinite}
.arc-bulb{width:1.1%;aspect-ratio:1;border-radius:50%;background:#fff3c4;box-shadow:0 0 6px 2px #ffd36a;animation:arcBulb 1.2s steps(2) infinite}
.arc-scr{left:34.4%;top:27.6%;width:32.4%;height:24.8%;overflow:hidden;border-radius:6px}
.arc-scr .sky{position:absolute;left:6%;top:16%;width:74%;height:43%;background:url(st/giftroom/sky_patch.webp) center/100% 100%;filter:blur(1px);border-radius:30%}
.arc-scr .aur{position:absolute;left:20%;top:-10%;width:90%;height:55%;background:linear-gradient(100deg,rgba(60,255,160,0),rgba(60,255,160,.35),rgba(255,90,200,.3),rgba(60,255,160,0));filter:blur(6px);mix-blend-mode:screen;animation:arcAur 5s ease-in-out infinite alternate}
.arc-scr .st{position:absolute;width:3px;height:3px;border-radius:50%;background:#fff;box-shadow:0 0 4px #fff;animation:arcTw 1.8s ease-in-out infinite}
.arc-scr .sl{position:absolute;left:6%;top:16%;width:74%;height:43%;background:url(st/giftroom/santa_fly.webp) center/100% 100% no-repeat;animation:arcBob 2.4s ease-in-out infinite}
.arc-scr .sl.flyR{animation:arcFlyR 3.2s ease-in-out}.arc-scr .sl.flyL{animation:arcFlyL 3.2s ease-in-out}
.arc-scr .scan{inset:0;position:absolute;background:repeating-linear-gradient(0deg,rgba(0,0,0,.12) 0 2px,rgba(0,0,0,0) 2px 4px);mix-blend-mode:multiply}
.arc-btns{width:12%;height:4.2%;top:58.6%;border-radius:8px;background:radial-gradient(ellipse,rgba(255,250,220,.55),rgba(255,250,220,0) 70%);mix-blend-mode:screen;animation:arcBulb 0.9s steps(2) infinite}
.arc-coin{left:46.5%;top:69%;width:7.8%;height:10%;border-radius:4px;background:radial-gradient(ellipse,rgba(255,215,120,.6),rgba(255,215,120,0) 70%);mix-blend-mode:screen;animation:arcGlow 2.2s ease-in-out infinite}
.arc-stick{width:7.4%;height:8%;top:51.8%;border-radius:50%;pointer-events:auto;cursor:pointer;border:0;padding:0;min-height:0;background:transparent}
.arc-stick:hover,.arc-stick:focus-visible{background:radial-gradient(circle,rgba(255,80,80,.45),rgba(255,80,80,0) 70%);outline:none}
.arc-stick.hit{animation:arcHit .5s ease-out}
.arc-tip{left:0;right:0;top:-28px;text-align:center;color:#f6ecd6;font:italic 15px Georgia,serif;opacity:.85}
@keyframes arcGlow{0%,100%{opacity:.35}50%{opacity:1}}@keyframes arcBulb{0%{opacity:1}100%{opacity:.15}}
@keyframes arcTw{0%,100%{opacity:.2;transform:scale(.6)}50%{opacity:1;transform:scale(1.2)}}
@keyframes arcAur{0%{opacity:.35;transform:translateX(-8%) skewX(-8deg)}100%{opacity:.9;transform:translateX(6%) skewX(6deg)}}
@keyframes arcBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-5%)}}
@keyframes arcFlyR{0%{transform:translate(0,0)}45%{transform:translate(150%,-28%)}46%{transform:translate(-150%,-10%)}100%{transform:translate(0,0)}}
@keyframes arcFlyL{0%{transform:translate(0,0) scaleX(1)}1%{transform:translate(0,0) scaleX(-1)}45%{transform:translate(-150%,-28%) scaleX(-1)}46%{transform:translate(150%,-10%) scaleX(-1)}99%{transform:translate(0,0) scaleX(-1)}100%{transform:translate(0,0) scaleX(1)}}
@keyframes arcHit{0%{background:radial-gradient(circle,rgba(255,120,120,.9),rgba(255,80,80,0) 70%)}100%{background:transparent}}
@media(prefers-reduced-motion:reduce){.arc-live *{animation-duration:6s!important}}`;
function arcadeLive(box) {
  if (!box || box.querySelector('.arc-live')) return;
  if (!document.getElementById('arcCss')) { const st = document.createElement('style'); st.id = 'arcCss'; st.textContent = ACSS; document.head.appendChild(st); }
  const L = document.createElement('div'); L.className = 'arc-live';
  let html = '<div class="arc-mq"></div>';
  for (let i = 0; i < 18; i++) { const u = i / 17; html += `<i class="arc-bulb" style="left:${31.5 + u * 37.2}%;top:${i % 2 ? 9.6 : 20.4}%;animation-delay:${(i % 3) * 0.4}s"></i>`; }
  html += '<div class="arc-scr"><div class="sky"></div><div class="aur"></div>';
  for (let i = 0; i < 14; i++) html += `<i class="st" style="left:${(i * 37) % 97}%;top:${(i * 23) % 45 + 3}%;animation-delay:${(i % 5) * 0.35}s"></i>`;
  html += '<div class="sl"></div><div class="scan"></div></div>';
  html += '<div class="arc-btns" style="left:36.4%"></div><div class="arc-btns" style="left:60.4%;animation-delay:.45s"></div><div class="arc-coin"></div>';
  html += '<button type="button" class="arc-stick" data-d="L" style="left:30%" aria-label="Left red joystick: Santa flies left"></button><button type="button" class="arc-stick" data-d="R" style="left:53.7%" aria-label="Right red joystick: Santa flies right"></button>';
  html += '<div class="arc-tip">Touch a red joystick</div>';
  L.innerHTML = html; box.appendChild(L);
  const sl = L.querySelector('.sl');
  L.querySelectorAll('.arc-stick').forEach(b => b.addEventListener('click', e => {
    e.stopPropagation(); b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit');
    sl.classList.remove('flyR', 'flyL'); void sl.offsetWidth; sl.classList.add(b.dataset.d === 'L' ? 'flyL' : 'flyR');
  }));
  sl.addEventListener('animationend', e => { if (/arcFly/.test(e.animationName)) sl.classList.remove('flyR', 'flyL'); });
}
export const _openThing = openThing;   // for tests
