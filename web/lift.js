// The lift behind the middle doors under the balcony (styled after Olive-Manor-Elevator-3D.html) and Santa's private
// gift room below (the photo room from thesantatree.com, st/giftroom/*.webp). The lift comes out of the green south wall
// of the gift room. Step in, press the button, the doors close and the cabin goes slowly down; the same way back up.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from './lib/meshopt_decoder_reference.js';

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
  { const bg = g.createRadialGradient(512, 280, 60, 512, 300, 620); bg.addColorStop(0, '#4a1f2a'); bg.addColorStop(1, '#22090f'); g.fillStyle = bg; g.fillRect(0, 0, 1024, 600); }   // 5 Dec (evening): deep wine velvet, so the gold shines
  g.strokeStyle = '#d8b25e'; g.lineWidth = 10; g.strokeRect(22, 22, 980, 556); g.lineWidth = 3; g.strokeRect(44, 44, 936, 512);
  const gr = g.createLinearGradient(0, 200, 0, 420); gr.addColorStop(0, '#fff0b0'); gr.addColorStop(0.5, '#f0c25a'); gr.addColorStop(1, '#ffe08a');
  g.fillStyle = gr; g.textAlign = 'center'; g.font = 'italic 92px "Snell Roundhand","Brush Script MT","Segoe Script",cursive';
  g.fillText('Imagination takes', 512, 270); g.fillText('you everywhere', 512, 390);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function wordTexture(word) {   // 5 Dec (evening): clear glass: almost no fill, a thin bright rim with a rainbow sheen, a sharp highlight; bigger gold words
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'), R = 248;
  const fill = g.createRadialGradient(256, 256, R * 0.55, 256, 256, R); fill.addColorStop(0, 'rgba(255,255,255,0.03)'); fill.addColorStop(0.82, 'rgba(220,240,255,0.08)'); fill.addColorStop(0.96, 'rgba(255,255,255,0.55)'); fill.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = fill; g.beginPath(); g.arc(256, 256, R, 0, 7); g.fill();
  const rim = g.createLinearGradient(40, 40, 470, 470); for (const [o, col] of [[0, 'rgba(255,170,220,.55)'], [0.3, 'rgba(170,220,255,.5)'], [0.6, 'rgba(190,255,210,.45)'], [1, 'rgba(255,230,160,.55)']]) rim.addColorStop(o, col);
  g.strokeStyle = rim; g.lineWidth = 5; g.beginPath(); g.arc(256, 256, R - 6, 0, 7); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.ellipse(168, 140, 52, 20, -0.65, 0, 7); g.fill();
  g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.ellipse(352, 380, 18, 7, -0.65, 0, 7); g.fill();
  g.textAlign = 'center'; g.textBaseline = 'middle'; const fs = word.length > 8 ? 74 : 96; g.font = `italic 700 ${fs}px Georgia, serif`;
  g.lineWidth = 7; g.strokeStyle = 'rgba(40,28,8,.55)'; g.strokeText(word, 256, 262);
  const gold = g.createLinearGradient(0, 220, 0, 300); gold.addColorStop(0, '#fff0b8'); gold.addColorStop(0.5, '#f0c65a'); gold.addColorStop(1, '#c8902c'); g.fillStyle = gold; g.fillText(word, 256, 262);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
const WORDS = ['Imagination', 'Wonder', 'Vision', 'Possibility', 'Energy', 'Intention'];
function addWordBubbles(group, cz) {
  const tex = WORDS.map(wordTexture), set = [];
  for (let i = 0; i < 9; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex[i % tex.length], transparent: true, depthWrite: false, toneMapped: false })); sp.visible = false; group.add(sp);
    set.push({ sp, life: -i * 0.72, cz }); }
  bubbleSets.push(set);
}
function tickBubbles(dt) {
  for (const set of bubbleSets) for (const b of set) {
    b.life += dt; if (b.life < 0) continue;
    const T = 6.5; if (b.life > T || !b.x) { if (b.life > T) b.life = 0; b.x = (Math.random() - 0.5) * 0.6; b.z = b.cz + 0.2 + (Math.random() - 0.5) * 0.4; b.s = 0.26 + Math.random() * 0.08; b.ph = Math.random() * 6; }
    const u = b.life / T, y = CAB.h - 0.15 - u * (CAB.h - 0.5);
    b.sp.position.set(b.x + Math.sin(b.life * 1.3 + b.ph) * 0.12, y, b.z + Math.cos(b.life * 1.1 + b.ph) * 0.06);
    const s = b.s * Math.min(1, b.life * 2); b.sp.scale.set(s, s, 1); b.sp.material.opacity = Math.min(1, b.life * 1.5) * (u > 0.85 ? (1 - u) / 0.15 : 1); b.sp.visible = true;   // (bigger since 5 Dec evening)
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
// 6 Dec: the three gold presents in the seat boxes (one model, shared by both cabins)
let giftsLoading = false;
function loadGifts() {
  if (giftsLoading) return; giftsLoading = true;
  fetch('st/giftroom/Lift_Gifts.json').then(r => r.json()).then(j => { const u8 = j.u8 || (() => { const bin = atob(j.glb), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return a; })();
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parse(u8.buffer, '', gl => {
      gl.scene.traverse(o => { if (o.isMesh && o.material) { o.material.envMap = app && app.env || null; o.material.envMapIntensity = 1.1; if (o.material.emissive) o.material.emissive.setHex(0x2a1c06); } });
      const at = { Gift_Parcel: [-0.5, 0.25], Gift_Round: [0.02, -0.1], Gift_Bow: [0.5, 0.3] };
      for (const d of drawers) { const tr = d.g.getObjectByName('giftTrio'); if (!tr) continue;
        for (const [n, [x, ry]] of Object.entries(at)) { const src = gl.scene.getObjectByName(n); if (!src) continue; const o = src.clone(); o.position.set(x, 0, 0); o.rotation.set(0, ry, 0); tr.add(o); } }
    }); }).catch(e => { giftsLoading = false; console.warn('lift gifts', e); });
}
// a click on the box under the seat opens it (and shows the presents); again closes it
export function handleClick(ray) {
  if (!drawers.length) return null;
  for (const d of drawers) { const hits = []; d.g.traverse(m => { if (m.isMesh && m.name === 'drawerFront') hits.push(m); });
    const h = ray.intersectObjects(hits, false)[0]; if (!h || h.distance > 4) continue;
    d.target = d.target ? 0 : 1; if (d.target) loadGifts(); return d.target ? 'Inside the box: three little gold presents · click the box to close it' : 'The box closes';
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
    // 5 Dec (evening): a real open box (sides and a back), the card propped up inside so the gold words read from where you stand
    for (const sx of [-1, 1]) { const sd = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.3, 0.42), plain); sd.position.set(sx * (W - 0.42) / 2, 0.2, 0.03); sd.name = 'drawerFront'; dr.add(sd); }
    { const bk = new THREE.Mesh(new THREE.BoxGeometry(W - 0.4, 0.3, 0.025), plain); bk.position.set(0, 0.2, -0.18); bk.name = 'drawerFront'; dr.add(bk); }
    // 6 Dec: in the box now: three little gold presents (Mathilda's models, worked in Blender: lift_gifts/lift_gifts.blend), they rise as it opens
    const trio = new THREE.Group(); trio.name = 'giftTrio'; trio.position.set(0, 0.07, 0.02); trio.userData.boxGift = { y: 0.07, z: 0.02 }; dr.add(trio);
    const glow = new THREE.PointLight(0xffd88a, 0, 1.2, 2); glow.name = 'boxGlow'; glow.position.set(0, 0.45, 0.25); dr.add(glow); }
  // 6 Dec: the gold sign hangs on the back wall over the bench, in a brass frame
  { const sw = 0.92, sh = sw * 0.586, sy = 1.66;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(sw + 0.07, sh + 0.07, 0.025), brass); frame.position.set(0, sy, CAB.back + 0.013); cabin.add(frame);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(sw, sh), new THREE.MeshBasicMaterial({ map: noteTexture(), toneMapped: false })); sign.position.set(0, sy, CAB.back + 0.027); sign.name = 'liftSign'; cabin.add(sign); }
  cabin2 = cabin.clone(true); cabin2.position.set(0, UP.y, UP.dz); a.scene.add(cabin2);
  for (const c of [cabin, cabin2]) { drawers.push({ g: c.getObjectByName('seatDrawer'), open: 0, target: 0 }); addWordBubbles(c, cz); }
  setTimeout(loadGifts, 3500);   // 6 Dec: the presents for the boxes, a little after the hall is ready
  doorGlows = [glowAt(a.scene, 0, -10.175 + 0.02, 0), glowAt(a.scene, 0, -12.555 + 0.02, UP.y)];   // olive green light under the lift doors
  slideL2 = cabin2.getObjectByName('slideL'); slideR2 = cabin2.getObjectByName('slideR');
  setSlide(0);
  buildGiftRoom();
}
function setSlide(v, v2 = v) { if (!slideL) return; slideL.position.x = -0.58 - 1.12 * (1 - v); slideR.position.x = 0.58 + 1.12 * (1 - v);
  if (slideL2) { slideL2.position.x = -0.58 - 1.12 * (1 - v2); slideR2.position.x = 0.58 + 1.12 * (1 - v2); } }

// ------------------------------------------------------------------ Santa's private gift room (photo room)
function buildGiftRoom() {   // 5 Dec (later): a real room you can walk round, built from the photos' own shelves and cabinets
  gift = new THREE.Scene(); gift.background = new THREE.Color(0x151a12);
  const G = GR, H = G.h, loader = new THREE.TextureLoader();
  const photo = (file, cb) => { const m = new THREE.MeshBasicMaterial({ toneMapped: false, color: 0xffffff }); loader.load('st/giftroom/' + file, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; m.map = t; m.needsUpdate = true; cb && cb(t); }); return m; };
  const tex = (w, h, draw, rx = 1, ry = 1) => { const t = canvasTex(w, h, draw); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t; };
  const B = (c, map) => new THREE.MeshBasicMaterial({ color: c, map: map || null, toneMapped: false });
  const add = (geo, m, x, y, z, ry = 0, rx = 0, parent = gift) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry, 0); parent.add(o); return o; };
  // walls: olive panelling (as in the photos), a warm carpet, a dark green coffered ceiling with a hatch over the lift
  const panel = tex(512, 512, (g, w, h) => { g.fillStyle = '#3b3a14'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 6; g.strokeRect(40, 40, w - 80, h * 0.55 - 40); g.strokeRect(40, h * 0.62, w - 80, h * 0.3);
    g.strokeStyle = 'rgba(150,150,80,.25)'; g.lineWidth = 3; g.strokeRect(46, 46, w - 92, h * 0.55 - 52); g.strokeRect(46, h * 0.62 + 6, w - 92, h * 0.3 - 12);
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,220,140,.08)'); gr.addColorStop(1, 'rgba(0,0,0,.15)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }, 1, 1);
  const carpet = tex(256, 256, (g, w, h) => { g.fillStyle = '#d8ad86'; g.fillRect(0, 0, w, h); for (let i = 0; i < 5000; i++) { g.fillStyle = Math.random() > 0.5 ? 'rgba(255,240,220,.18)' : 'rgba(120,80,50,.12)'; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } }, 6, 6);
  const wallM = B(0xffffff, panel); panel.repeat.set(1, 1);
  const wallAt = (w, x, z, ry) => { const t = panel.clone(); t.needsUpdate = true; t.repeat.set(w / 1.6, 1); const m = B(0xffffff, t); return add(new THREE.PlaneGeometry(w, H), m, x, H / 2, z, ry); };
  wallAt(2 * G.x, 0, G.n, 0); wallAt(2 * G.x, 0, G.s, Math.PI); wallAt(G.s - G.n, G.x, (G.n + G.s) / 2, -Math.PI / 2); wallAt(G.s - G.n, -G.x, (G.n + G.s) / 2, Math.PI / 2);
  add(new THREE.PlaneGeometry(2 * G.x, G.s - G.n), B(0xffffff, carpet), 0, 0, (G.n + G.s) / 2, 0, -Math.PI / 2);
  { const cm = B(0x2b2a0d), hx = 0.7, hz0 = G.hatch.z - 0.45, hz1 = G.hatch.z + 0.45;   // the ceiling, with a hole for the hatch
    const piece = (x0, x1, z0, z1) => add(new THREE.PlaneGeometry(x1 - x0, z1 - z0), cm, (x0 + x1) / 2, H, (z0 + z1) / 2, 0, Math.PI / 2);
    piece(-G.x, G.x, G.n, hz0); piece(-G.x, G.x, hz1, G.s); piece(-G.x, -hx, hz0, hz1); piece(hx, G.x, hz0, hz1);
    const beam = B(0x35340f); for (let x = -G.x + 1.6; x < G.x; x += 1.6) add(new THREE.BoxGeometry(0.16, 0.16, G.s - G.n), beam, x, H - 0.08, (G.n + G.s) / 2);
    for (let z = G.n + 1.6; z < G.s - 0.2; z += 1.6) add(new THREE.BoxGeometry(2 * G.x, 0.16, 0.16), beam, 0, H - 0.08, z);
    const wood = B(0x6b3d1e), dark = B(0x050403);   // the hatch: a walnut frame, the lid hanging open, and darkness up inside
    for (const [w, d, x, z] of [[1.5, 0.08, 0, hz0], [1.5, 0.08, 0, hz1], [0.08, 0.98, -hx, G.hatch.z], [0.08, 0.98, hx, G.hatch.z]]) add(new THREE.BoxGeometry(w, 0.14, d), wood, x, H - 0.05, z);
    const lid = new THREE.Group(); lid.position.set(0, H - 0.02, hz1); lid.rotation.x = -1.25; gift.add(lid); add(new THREE.BoxGeometry(1.36, 0.05, 0.86), wood, 0, 0, -0.43, 0, 0, lid);
    for (const x of [-0.5, 0.5]) add(new THREE.BoxGeometry(0.1, 0.06, 0.12), B(0xc9a456), x, 0.03, -0.05, 0, 0, lid);
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.6, 0.9), new THREE.MeshBasicMaterial({ color: 0x030303, side: THREE.BackSide })); shaft.position.set(0, H + 0.8, G.hatch.z); gift.add(shaft); }
  // the shelf walls from the photos: east (cabinet in the middle) and west (the arcade cabinet in the middle); the arched niche north
  const unit = (file, w, h, x, z, ry) => add(new THREE.PlaneGeometry(w, h), photo(file), x, h / 2, z, ry);
  const EU = { w: 5.2, h: 5.2 * 595 / 1045 }, WU = { w: 5.2, h: 5.2 * 585 / 975 };
  const east = unit('crops/g_east_unit.webp', EU.w, EU.h, G.x - 0.01, -0.3, -Math.PI / 2), west = unit('crops/g_west_unit.webp', WU.w, WU.h, -G.x + 0.01, -0.3, Math.PI / 2);
  { const niche = unit('crops/g_niche.webp', 3.4, 3.4 * 238 / 535, 0, G.n + 0.01, 0); niche.position.y = 1.05 + 3.4 * 238 / 535 / 2;
    add(new THREE.PlaneGeometry(3.4, 1.05), B(0x221f0a), 0, 0.525, G.n + 0.012); }   // below the niche, behind the table
  // spots to open (in % of the unit pictures): [kind, left, top, width, height]
  const hm = new THREE.MeshBasicMaterial({ visible: false });
  const spots = (mesh, w, h, list) => { for (const [kind, l, t, ww, hh] of list) { const p = new THREE.Mesh(new THREE.PlaneGeometry(ww / 100 * w, hh / 100 * h), hm); p.position.set((l + ww / 2) / 100 * w - w / 2, h / 2 - (t + hh / 2) / 100 * h, 0.02); p.userData.open = kind; mesh.add(p); giftHits.push(p); } };
  spots(east, EU.w, EU.h, [['cabinet', 38.3, 0, 26.3, 81], ['drawer', 3.8, 82, 31, 10], ['drawer', 38.8, 82, 26, 10], ['drawer', 68.5, 82, 31, 10]]);
  spots(west, WU.w, WU.h, [['arcade', 35.9, 0, 28.2, 78], ['drawer', 3, 82, 31, 10], ['drawer', 37.4, 82, 26, 10], ['drawer', 67, 82, 31, 10]]);
  // brass wall lights with candles either side of the niche
  const brass = new THREE.MeshStandardMaterial({ color: 0xd4ad5c, metalness: 0.9, roughness: 0.3, emissive: 0x3a2808 });
  const flameM = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.8, 1.0), toneMapped: false }), candleM = B(0xf4ecd8);
  for (const x of [-2.4, 2.4]) { add(new THREE.BoxGeometry(0.06, 0.18, 0.06), brass, x, 1.95, G.n + 0.05);
    for (const dx of [-0.13, 0.13]) { add(new THREE.CylinderGeometry(0.02, 0.02, 0.2, 8), candleM, x + dx, 2.18, G.n + 0.1); add(new THREE.SphereGeometry(0.022, 8, 6), flameM, x + dx, 2.31, G.n + 0.1); add(new THREE.BoxGeometry(0.28, 0.02, 0.04), brass, x, 2.06, G.n + 0.1); } }
  // the pendant: a brass bowl of light
  { const bowl = new THREE.Mesh(new THREE.LatheGeometry([[0.001, 0], [0.45, 0.02], [0.5, 0.14], [0.001, 0.16]].map(([a, b]) => new THREE.Vector2(a, b)), 40), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.0, 1.7, 1.2), toneMapped: false }));
    bowl.position.set(0, H - 0.75, -0.3); gift.add(bowl); add(new THREE.TorusGeometry(0.5, 0.025, 8, 40), brass, 0, H - 0.6, -0.3, 0, Math.PI / 2); add(new THREE.CylinderGeometry(0.012, 0.012, 0.6, 6), brass, 0, H - 0.3, -0.3); }
  gift.add(new THREE.HemisphereLight(0xfff0d8, 0x4a3a1a, 1.6));
  const pl = new THREE.PointLight(0xffd9a0, 4, 10, 1.4); pl.position.set(0, H - 0.9, -0.3); gift.add(pl);
  // the oval table: a walnut top on a fluted olive drum with brass bands, and the presents on it
  { const T = G.table, g = new THREE.Group(); g.position.set(T.x, 0, T.z); g.scale.set(T.rx, 1, T.rz); gift.add(g);
    const flutes = tex(1024, 128, (q, w, h) => { for (let i = 0; i < 96; i++) { const gr = q.createLinearGradient(i * w / 96, 0, (i + 1) * w / 96, 0); gr.addColorStop(0, '#2a2a0c'); gr.addColorStop(0.5, '#4a4a1c'); gr.addColorStop(1, '#22220a'); q.fillStyle = gr; q.fillRect(i * w / 96, 0, w / 96 + 1, h); } });
    const L = (c, e) => new THREE.MeshLambertMaterial({ color: c, emissive: e });
    add(new THREE.CylinderGeometry(1, 1, 0.78, 96, 1, true), new THREE.MeshLambertMaterial({ map: flutes, emissive: 0x1a1a08 }), 0, 0.47, 0, 0, 0, g);
    add(new THREE.CylinderGeometry(1.02, 1.04, 0.07, 96), brass, 0, 0.035, 0, 0, 0, g);
    add(new THREE.CylinderGeometry(1.05, 1.05, 0.06, 96), brass, 0, 0.87, 0, 0, 0, g);
    add(new THREE.CylinderGeometry(1.08, 1.08, 0.05, 96), L(0x7a4320, 0x2a1408), 0, 0.925, 0, 0, 0, g); }
  const papers = {
    cream: tex(256, 256, (q, w, h) => { q.fillStyle = '#efe4cc'; q.fillRect(0, 0, w, h); q.strokeStyle = 'rgba(160,140,90,.45)'; q.lineWidth = 2; for (let i = 0; i < 26; i++) { const x = Math.random() * w, y = Math.random() * h; q.beginPath(); q.ellipse(x, y, 9, 4, Math.random() * 3, 0, 7); q.stroke(); q.beginPath(); q.moveTo(x, y); q.quadraticCurveTo(x + 10, y + 12, x + 4, y + 22); q.stroke(); } }),
    red: tex(64, 64, (q, w, h) => { const gr = q.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#8e1622'); gr.addColorStop(1, '#6a0d16'); q.fillStyle = gr; q.fillRect(0, 0, w, h); }),
    green: tex(64, 64, (q, w, h) => { const gr = q.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#2f5a2a'); gr.addColorStop(1, '#1f401c'); q.fillStyle = gr; q.fillRect(0, 0, w, h); }),
    gold: tex(128, 128, (q, w, h) => { q.fillStyle = '#d9b876'; q.fillRect(0, 0, w, h); q.strokeStyle = 'rgba(150,110,40,.5)'; for (let i = 0; i < 40; i++) { q.beginPath(); q.arc(Math.random() * w, Math.random() * h, 4 + Math.random() * 6, 0, 3); q.stroke(); } }) };
  const ribbons = { red: 0x8a1520, green: 0x234a22, cream: 0xf0e6cc, gold: 0xc9a456 };
  const present = (x, z, w, d, h, paper, rib, ry, open) => {
    const g = new THREE.Group(); g.position.set(G.table.x + x, 0.95, G.table.z + z); g.rotation.y = ry; gift.add(g);
    const pm = new THREE.MeshLambertMaterial({ map: papers[paper], emissive: 0x2a2418 }), rm = new THREE.MeshLambertMaterial({ color: ribbons[rib], emissive: new THREE.Color(ribbons[rib]).multiplyScalar(0.25) });
    const box = add(new THREE.BoxGeometry(w, h, d), pm, 0, h / 2, 0, 0, 0, g);
    add(new THREE.BoxGeometry(w + 0.004, h + 0.004, d * 0.16), rm, 0, h / 2, 0, 0, 0, g); add(new THREE.BoxGeometry(w * 0.16, h + 0.004, d + 0.004), rm, 0, h / 2, 0, 0, 0, g);
    const s = Math.min(w, d) * 0.32; for (const k of [-1, 1]) { const lp = add(new THREE.SphereGeometry(1, 12, 8), rm, k * s * 0.75, h + s * 0.35, 0, 0, 0, g); lp.scale.set(s * 0.8, s * 0.42, s * 0.35); lp.rotation.z = k * 0.4; }
    add(new THREE.SphereGeometry(s * 0.3, 10, 8), rm, 0, h + s * 0.25, 0, 0, 0, g);
    if (open) { box.userData.open = open; giftHits.push(box); }
    return g;
  };
  present(-0.4, 0.05, 0.62, 0.55, 0.6, 'cream', 'red', 0.1, 'present');   // the big one: the golden toothbrush and toothpaste
  present(0.45, -0.2, 0.5, 0.45, 0.42, 'green', 'green', -0.2); present(-1.15, 0.2, 0.5, 0.38, 0.22, 'red', 'cream', 0.3);
  present(-0.75, 0.55, 0.45, 0.32, 0.18, 'gold', 'gold', -0.1); present(0.35, 0.5, 0.62, 0.34, 0.2, 'red', 'cream', 0.05);
  present(1.0, 0.1, 0.34, 0.34, 0.3, 'cream', 'green', 0.4); present(-0.2, -0.5, 0.4, 0.3, 0.25, 'gold', 'red', 0.3);
  { const bw = new THREE.Mesh(new THREE.LatheGeometry([[0.001, 0], [0.08, 0], [0.03, 0.04], [0.03, 0.16], [0.18, 0.22], [0.2, 0.25], [0.001, 0.25]].map(([a, b]) => new THREE.Vector2(a, b)), 28), brass); bw.position.set(G.table.x + 1.35, 0.95, G.table.z - 0.15); gift.add(bw);
    for (let i = 0; i < 6; i++) { const a = i * 1.05; add(new THREE.SphereGeometry(0.065, 14, 10), brass, G.table.x + 1.35 + Math.cos(a) * 0.09, 1.25 + (i > 3 ? 0.07 : 0), G.table.z - 0.15 + Math.sin(a) * 0.09); } }
  // the lift doors in the south wall: a brass frame and the two olive leaves (they fold back when the lift opens)
  const south = new THREE.Group(); south.position.set(0, 0, G.s - 0.01); south.rotation.y = Math.PI; gift.add(south);
  const lw = 0.8, lh = 2.4; add(new THREE.PlaneGeometry(1.9, 2.75), B(0x3a2f12), 0, 2.75 / 2, -0.002, 0, 0, south);
  { const lines = ['If anyone asks,', 'you were looking for the bathroom'];   // 9 Dec: gold words over the lift, like the ones in the hall
    const t = tex(2048, 384, (g, W, H) => { let fs = 170; do { g.font = `italic ${fs}px "Snell Roundhand","Brush Script MT","Segoe Script",cursive`; fs -= 6; } while (Math.max(...lines.map(l => g.measureText(l).width)) > W - 100 && fs > 60);
      g.textAlign = 'center'; g.textBaseline = 'middle'; lines.forEach((l, i) => { const y = 100 + i * 184, gr = g.createLinearGradient(0, y - 70, 0, y + 70); gr.addColorStop(0, '#ffe7a0'); gr.addColorStop(0.5, '#cf9a3c'); gr.addColorStop(1, '#fff0b8');
        g.lineWidth = 8; g.strokeStyle = 'rgba(30,18,0,.85)'; g.strokeText(l, W / 2, y); g.fillStyle = gr; g.fillText(l, W / 2, y); }); });
    t.repeat.set(1, 1); const m = add(new THREE.PlaneGeometry(1.9, 0.356), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false }), 0, 2.98, 0.004, 0, 0, south); m.name = 'Lift_Inscription'; }
  for (const [w, h, x, y] of [[1.84, 0.08, 0, lh + 0.04], [0.08, lh, -lw - 0.04, lh / 2], [0.08, lh, lw + 0.04, lh / 2]]) add(new THREE.BoxGeometry(w, h, 0.05), brass, x, y, 0.02, 0, 0, south);
  add(new THREE.SphereGeometry(0.05, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(2, 1.8, 1.4), toneMapped: false }), 0, lh + 0.2, 0.03, 0, 0, south);
  const leafTex = olivePanel(256, 512);
  giftLeaves = [0, 1].map(k => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(lw, lh), new THREE.MeshBasicMaterial({ map: leafTex, toneMapped: false, color: new THREE.Color(0.86, 0.84, 0.8) }));
    m.position.set(-lw / 2 + k * lw, lh / 2, 0.004); south.add(m); m.userData.home = m.position.x; m.userData.dir = k ? 1 : -1;
    const edge = new THREE.Mesh(new THREE.PlaneGeometry(0.012, lh), new THREE.MeshBasicMaterial({ color: 0xc9a456, toneMapped: false })); edge.position.set(k ? -lw / 2 + 0.006 : lw / 2 - 0.006, 0, 0.001); m.add(edge);
    return m;
  });
}
// 5 Dec (later): the gift room's size and what you walk round
export const GR = { x: 3.9, n: -3.9, s: 3.9, h: 3.3, table: { x: 0, z: -0.6, rx: 1.75, rz: 0.95 }, hatch: { z: 1.9 } };
export function giftAllows(x, z) {
  const G = GR, T = G.table;
  if (Math.abs(x) > G.x - 0.55 || z < G.n + 0.45 || z > G.s - 0.35) return false;
  return ((x - T.x) / (T.rx + 0.38)) ** 2 + ((z - T.z) / (T.rz + 0.38)) ** 2 > 1;
}
export const nearLiftDown = (x, z) => Math.abs(x) < 1.1 && z > GR.s - 1.3;
export const underHatch = (x, z) => Math.abs(x) < 0.6 && Math.abs(z - GR.hatch.z) < 0.45;
let head = 0, headTarget = 0;
export function hatchToggle() { headTarget = headTarget ? 0 : 1; return headTarget; }
export const headInHatch = () => headTarget === 1;
export function giftEye(dt) { head += (headTarget - head) * Math.min(1, dt * 2.2); return head * 1.95; }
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
// 9 Dec: the lift in the gift room opens when you click it or walk up to it (it used to stay shut until you pressed E)
export function giftLiftHit(ray) { if (!gift) return null; const h = ray.intersectObjects(gift.children, true)[0]; return h && Math.abs(h.point.x) < 1.0 && h.point.y < 2.7 && h.point.z > GR.s - 0.3 ? h : null; }   /* anything you click on the lift wall round the doors */
export function giftDoorsNear(on) { if (state === 'gift') giftOpenTarget = on ? 1 : 0; }
function openThing(kind) {
  if (!document.getElementById('grgCss')) { const st = document.createElement('style'); st.id = 'grgCss'; st.textContent = `
    .grg{position:fixed;inset:0;z-index:8;display:flex;flex-direction:column;align-items:center;justify-content:center;background:rgba(10,12,8,.72);opacity:0;transition:opacity .4s;cursor:pointer;padding:16px}
    .grg.on{opacity:1}.grg .box{position:relative;width:min(84vw,70vh);max-width:720px}.grg.cabinet .box,.grg.arcade .box{width:min(78vw,46vh)}.grg.present .box{width:min(80vw,58vh)}
    .grg img{display:block;width:100%;border-radius:8px;box-shadow:0 14px 40px #000b}.grg img+img{position:absolute;inset:0}
    .grg img{opacity:0;transition:opacity .45s ease}.grg img.on{opacity:1}
    .grg p{margin:16px 0 0;max-width:min(84vw,620px);text-align:center;color:#f6ecd6;font:italic 19px/1.4 Georgia,serif;opacity:0;transition:opacity .6s}.grg.done p{opacity:1}
    .grg button{position:absolute;top:14px;right:14px;min-width:44px;min-height:44px;border-radius:22px;font-size:22px}`; document.head.appendChild(st); }
  giftUI = document.createElement('div'); giftUI.className = 'grg ' + kind; giftUI.setAttribute('role', 'dialog'); giftUI.setAttribute('aria-label', OPENTX[kind][0]);
  const seq = kind === 'arcade' ? [2, 2, 3] : [1, 2, 3];   // 5 Dec: the arcade's first picture showed a different cabinet
  giftUI.innerHTML = `<div class="box">${seq.map((n, i) => `<img alt="" src="st/giftroom/${kind}${n}.webp"${i === 0 ? ' class="on"' : ''}>`).join('')}</div><p>${OPENTX[kind][1]}</p><button type="button" aria-label="Close">×</button>`;
  document.body.appendChild(giftUI); requestAnimationFrame(() => giftUI && giftUI.classList.add('on'));
  const im = giftUI.querySelectorAll('img'), reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const step = (i, ms) => giftTimers.push(setTimeout(() => { im[i - 1].classList.remove('on'); im[i].classList.add('on'); }, ms));
  if (reduce) { im[0].classList.remove('on'); im[2].classList.add('on'); giftUI.classList.add('done'); }
  else { step(1, kind === 'drawer' ? 800 : 900); step(2, kind === 'drawer' ? 1700 : 2000); giftTimers.push(setTimeout(() => giftUI && giftUI.classList.add('done'), 2300)); }
  const close = () => {
    if (!giftUI) return; giftTimers.forEach(clearTimeout); giftTimers = [];
    const g = giftUI; giftUI = null; g.classList.remove('on'); setTimeout(() => g.remove(), 400);
  };
  giftUI.addEventListener('click', e => { if (!e.target.closest('.box') || e.target.closest('button[aria-label="Close"]')) close(); });   // 5 Dec: touching the machine does not close it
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
  for (const d of drawers) { d.open += (d.target - d.open) * Math.min(1, dt * 4); d.g.position.z = CAB.back + 0.27 + d.open * 0.42; const gl = d.g.getObjectByName('boxGlow'); if (gl) gl.intensity = 0.8 * d.open;
    d.g.traverse(m => { const b = m.userData && m.userData.boxCard; if (!b) return;   // 5 Dec (night): the card rises out of the box towards your eyes, so it is easy to read
      const k = Math.max(0, Math.min(1, (d.open - 0.35) / 0.65)), e = k * k * (3 - 2 * k);
      m.position.y = b.y + e * 0.62; m.position.z = b.z + e * 0.12; m.rotation.x = -0.62 + e * 0.5; m.scale.setScalar(1 + e * 0.45); m.renderOrder = e > 0 ? 3 : 0; });
    { const tr = d.g.getObjectByName('giftTrio'), b = tr && tr.userData.boxGift; if (b) { const k = Math.max(0, Math.min(1, (d.open - 0.3) / 0.7)), e = k * k * (3 - 2 * k);   // the presents lift a little and tip towards you
      tr.position.y = b.y + e * 0.44; tr.position.z = b.z + e * 0.03; tr.rotation.x = 0; tr.scale.setScalar(1 + e * 0.12); } } }   // 6 Dec (evening): straight up, clear of the rim, so nothing cuts through the box's front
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
    const r = ease((t - 1.9) / 1.6), sgn = dest === 'roof' || dest === 'space' || dest === 1 ? 1 : -1; dy = sgn * 0.5 * r + Math.sin(r * Math.PI) * Math.sin(t * 9) * 0.01;
    if (t > 3.5 && t < 99) { t = 100; if (dest === 'roof') app.arriveRoof(); else if (dest === 'space') app.arriveSpace(); else if (dest === 'aqua') app.arriveAqua(); else if (dest === 'gift') app.arriveGift(); else app.arriveFloor(dest); }
  } else if (state === 'arrive') {   // the last bit of the ride, then the doors open
    const r = ease(t / 1.1); dy = (dest ? -0.25 : 0.25) * (1 - r);
    if (t > 1.15) { if (dest) slide2Target = 0; else slideTarget = 0; app.openHallDoor(dest); }
    if (t > 2.3) { state = 'in'; dy = 0; app.setBusy(false); app.setHint(dest ? 'Upstairs · walk out onto the balcony' : 'In the hall · walk out through the doors'); }
  } else if (state === 'opening-gift') {
    if (t > 1.6) { state = 'up-fade'; app.leaveGift(); }
  }
  // 6 Dec: the cabin doors move at an even pace (1.1 s end to end) with a soft start and stop, so they really shut before the ride
  const step = (v, tg) => v + Math.sign(tg - v) * Math.min(Math.abs(tg - v), dt / 1.1);
  slide = step(slide, slideTarget); slide2 = step(slide2, slide2Target); setSlide(ease(slide), ease(slide2));
  cabin.position.y = dy; if (cabin2) cabin2.position.y = UP.y + dy;
  giftOpen += (giftOpenTarget - giftOpen) * Math.min(1, dt * 2.4); if (giftLeaves) poseGift();
}
// called by app when the fade into the gift room is done / back in the cabin at the bottom
export function inGift() { state = 'gift'; dy = -DROP; giftOpen = 0; giftOpenTarget = 0; head = 0; headTarget = 0; }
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
  const here = level === 'aqua' ? 'aqua' : level ? 1 : 0;
  panel.innerHTML = `<h3>Where to?</h3><div class="lp-b"><button data-d="space">✦ Space</button><button data-d="roof">▲ The roof</button>${here === 1 ? '<button data-out="1">Step out onto the balcony floor (you are here)</button>' : '<button data-d="1">The balcony floor</button>'}${here === 0 ? '<button data-out="0">Step out into the hall (you are here)</button>' : '<button data-d="0">The hall</button>'}<button data-d="aqua" ${here === 'aqua' ? 'disabled' : ''}>▼ The aquarium${here === 'aqua' ? ' (you are here)' : ''}</button><button data-d="gift">▼ Santa’s private gift room</button></div><button class="lp-x">Stay here</button>`;
  document.body.appendChild(panel); app.onModal && app.onModal(true);
  panel.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') hidePanel(); });
  panel.addEventListener('pointerdown', e => e.stopPropagation());
  panel.querySelector('.lp-x').onclick = hidePanel;
  const out = panel.querySelector('[data-out]'); if (out) out.onclick = () => { const lv = +out.dataset.out; hidePanel(); if (lv) slide2Target = 0; else slideTarget = 0; app.openHallDoor(lv); app.walkTo(0, lv ? -11.3 : -8.6, Math.PI); };   // 6 Dec (evening): out of the lift again, where you are
  panel.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { const d = b.dataset.d; hidePanel(); go(here, d === 'roof' || d === 'gift' || d === 'space' || d === 'aqua' ? d : +d); });
  panel.querySelector('button:not([disabled])').focus();
}
function hidePanel() { if (!panel) return; panel.remove(); panel = null; app.onModal && app.onModal(false); }
export const panelOpen = () => !!panel;
function go(here, d) {
  if (here === 'aqua') { goFromAqua(d); return; }
  if (d === 'gift' && here === 0) { goDown(); return; }
  from = here; dest = d; state = 'ride'; t = 0; app.setBusy(true);
  app.setHint(d === 'aqua' ? 'Down to the aquarium…' : d === 'space' ? 'Up, up, up… to space' : d === 'roof' ? 'Up to the roof…' : d === 'gift' ? 'Down to Santa’s private gift room…' : d ? 'Up to the balcony floor…' : 'Down to the hall…');
}
// 6 Dec: from the aquarium: its doors close, a short ride, then (behind a fade) wherever you chose
function goFromAqua(d) {
  app.setBusy(true); app.aquaDoors(false);
  app.setHint(d === 'gift' ? 'Down to Santa’s private gift room…' : d === 'space' ? 'Up, up, up… to space' : d === 'roof' ? 'Up to the roof…' : d ? 'Up to the balcony floor…' : 'Up to the hall…');
  setTimeout(() => { if (d === 'roof') app.arriveRoof(); else if (d === 'space') app.arriveSpace(); else if (d === 'gift') app.arriveGift(); else app.arriveFloor(d); }, 2300);
}
// app: the player is now in the other cabin (behind a fade)
export function arrived(level) { state = 'arrive'; t = 0; dest = level; if (level) { slide2 = 1; slide2Target = 1; } else { slide = 1; slideTarget = 1; } dy = level ? -0.25 : 0.25; }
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
  arcadeGame(L, sl); return;
  L.querySelectorAll('.arc-stick').forEach(b => b.addEventListener('click', e => {
    e.stopPropagation(); b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit');
    sl.classList.remove('flyR', 'flyL'); void sl.offsetWidth; sl.classList.add(b.dataset.d === 'L' ? 'flyL' : 'flyR');
  }));
  sl.addEventListener('animationend', e => { if (/arcFly/.test(e.animationName)) sl.classList.remove('flyR', 'flyL'); });
}
export const _openThing = openThing;   // for tests
// 5 Dec: the North Star Arcade can be played: hold the left red joystick to fly Santa up, the right one to fly him down
// (or ↑ ↓ / W S). Catch the stars (1 point) and the presents (5), miss the snow clouds. 40 seconds a round.
function arcadeGame(L, sl) {
  const scr = L.querySelector('.arc-scr'), cv = document.createElement('canvas'); cv.width = 480; cv.height = 300;
  Object.assign(cv.style, { position: 'absolute', inset: '0', width: '100%', height: '100%' }); scr.insertBefore(cv, scr.querySelector('.scan'));
  const tip = L.querySelector('.arc-tip'); tip.textContent = 'Hold a red joystick to play: left flies up, right flies down';
  const g = cv.getContext('2d'), santa = new Image(); santa.src = 'st/giftroom/santa_fly.webp';
  let y = 150, vy = 0, items = [], score = 0, best = 0, t = 0, left = 40, playing = false, last = 0, up = false, down = false, msg = 'Press a joystick to start';
  try { best = +localStorage.getItem('stm-arcade-best') || 0; } catch (e) {}
  const start = () => { if (playing) return; playing = true; score = 0; left = 40; items = []; sl.style.display = 'none'; msg = ''; };
  L.querySelectorAll('.arc-stick').forEach(b => {
    const k = b.dataset.d === 'L' ? 'u' : 'd', set = v => { if (k === 'u') up = v; else down = v; };
    b.addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); set(true); start(); b.classList.add('hit'); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => b.addEventListener(ev, () => { set(false); b.classList.remove('hit'); }));
    b.addEventListener('click', e => e.stopPropagation());
  });
  const key = (e, v) => { if (!document.body.contains(cv)) return; if (/^(ArrowUp|w|W)$/.test(e.key)) { up = v; if (v) start(); e.preventDefault(); } if (/^(ArrowDown|s|S)$/.test(e.key)) { down = v; if (v) start(); e.preventDefault(); } };
  const kd = e => key(e, true), ku = e => key(e, false); addEventListener('keydown', kd); addEventListener('keyup', ku);
  const frame = now => {
    if (!document.body.contains(cv)) { removeEventListener('keydown', kd); removeEventListener('keyup', ku); return; }
    const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now; t += dt;
    g.clearRect(0, 0, 480, 300);
    if (playing) {
      vy += ((up ? -220 : 0) + (down ? 220 : 0) - vy) * Math.min(1, dt * 6); y = Math.max(40, Math.min(270, y + vy * dt));
      left -= dt; if (Math.random() < dt * 2.4) items.push({ x: 500, y: 30 + Math.random() * 250, k: Math.random() < 0.62 ? 'star' : Math.random() < 0.6 ? 'gift' : 'cloud', v: 120 + Math.random() * 90 });
      for (const it of items) { it.x -= it.v * dt; if (!it.hit && Math.abs(it.x - 110) < 34 && Math.abs(it.y - y) < 30) { it.hit = true; if (it.k === 'star') score += 1; else if (it.k === 'gift') score += 5; else score = Math.max(0, score - 3); } }
      items = items.filter(it => it.x > -30 && !it.hit);
      if (left <= 0) { playing = false; best = Math.max(best, score); try { localStorage.setItem('stm-arcade-best', best); } catch (e) {} msg = `Ho ho ho! ${score} points · best ${best} · press a joystick to play again`; }
    }
    for (const it of items) {
      if (it.k === 'star') { g.fillStyle = '#ffe98a'; g.shadowColor = '#fff3b0'; g.shadowBlur = 12; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 6 : 14, a = i * Math.PI / 5 + t * 2; g.lineTo(it.x + Math.cos(a) * r, it.y + Math.sin(a) * r); } g.fill(); g.shadowBlur = 0; }
      else if (it.k === 'gift') { g.fillStyle = '#c41e2e'; g.fillRect(it.x - 12, it.y - 12, 24, 24); g.fillStyle = '#f7d774'; g.fillRect(it.x - 2, it.y - 12, 4, 24); g.fillRect(it.x - 12, it.y - 2, 24, 4); }
      else { g.fillStyle = 'rgba(210,225,245,.85)'; for (const [dx, dy, r] of [[-12, 4, 12], [0, -4, 15], [13, 4, 11]]) { g.beginPath(); g.arc(it.x + dx, it.y + dy, r, 0, 7); g.fill(); } }
    }
    if (playing && santa.complete) g.drawImage(santa, 40, y - 32, 140, 64);
    g.fillStyle = '#fff6d8'; g.font = 'bold 18px Georgia, serif'; g.textAlign = 'left';
    if (playing) { g.fillText(`★ ${score}`, 14, 24); g.textAlign = 'right'; g.fillText(`${Math.ceil(left)} s`, 466, 24); }
    else { g.textAlign = 'center'; g.font = 'italic 17px Georgia, serif'; g.fillText(msg, 240, 150); }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
