// 8 Dec: in the Think, Feel & Dream room, big white feathers sail down from the ceiling (Mathilda): every 3 seconds one starts
// somewhere new, rocks gently from side to side like a falling feather, and sinks on into the floor. Along its middle, in
// golden handwriting, "A dream". The feather turns towards you as it falls, so the words can be read. Painted here (no files).
import * as THREE from 'three';

const EVERY = 3, FALL = 0.36, LEN = 1.25, WID = 0.47;   // seconds between feathers, metres a second, size
let room = null, blocked = null, group = null, mat = null, pool = [], live = [], next = 0.5, rnd = Math.random;

function texture() {
  const W = 1024, H = 388, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), cy = H / 2;
  // the vanes: fine barbs curving back from the shaft, wider in the middle, with a split or two
  const vane = x => { const u = (x - 70) / (W - 110); return u < 0 || u > 1 ? 0 : Math.pow(Math.sin(Math.PI * Math.pow(u, 0.8)), 0.7) * (cy - 14) * (u < 0.15 ? u / 0.15 : 1); };
  for (const side of [-1, 1]) for (let x = 80; x < W - 40; x += 2.2) {
    const h = vane(x) * (side < 0 ? 1 : 0.86) * (0.93 + 0.07 * Math.sin(x * 0.11)); if (h < 2) continue;
    if ((side > 0 && x > 520 && x < 528) || (side < 0 && x > 700 && x < 709)) continue;   // the little splits in the vane
    const shade = 240 + Math.floor(Math.random() * 15);
    g.strokeStyle = `rgba(${shade},${shade},${shade + 2},${0.8 + Math.random() * 0.2})`; g.lineWidth = 2.3;
    g.beginPath(); g.moveTo(x, cy); g.quadraticCurveTo(x + h * 0.35, cy + side * h * 0.55, x + h * 0.62, cy + side * h); g.stroke();
  }
  g.globalCompositeOperation = 'destination-out';   // soft, wispy edges
  for (let i = 0; i < 900; i++) { const x = 80 + Math.random() * (W - 120), side = Math.random() < 0.5 ? -1 : 1, h = vane(x) * (0.82 + Math.random() * 0.25); g.fillStyle = `rgba(0,0,0,${Math.random() * 0.5})`; g.beginPath(); g.arc(x + h * 0.6, cy + side * h, 2 + Math.random() * 5, 0, 7); g.fill(); }
  g.globalCompositeOperation = 'source-over';
  // a little down at the quill end, and the shaft
  for (let i = 0; i < 140; i++) { const a = Math.random() * 6.28, r = Math.random() * 46; g.strokeStyle = 'rgba(250,250,252,.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(70, cy); g.lineTo(70 + Math.cos(a) * r * 0.6 + 20, cy + Math.sin(a) * r); g.stroke(); }
  const sh = g.createLinearGradient(20, 0, W - 30, 0); sh.addColorStop(0, '#d9cfbd'); sh.addColorStop(0.3, '#f4efe4'); sh.addColorStop(1, '#fbf8f2');
  g.strokeStyle = sh; g.lineCap = 'round'; g.lineWidth = 7; g.beginPath(); g.moveTo(16, cy + 3); g.quadraticCurveTo(W * 0.5, cy - 9, W - 30, cy - 2); g.stroke();
  g.lineWidth = 3; g.strokeStyle = 'rgba(190,180,160,.6)'; g.beginPath(); g.moveTo(16, cy + 5); g.quadraticCurveTo(W * 0.5, cy - 7, W - 30, cy); g.stroke();
  // "A dream" in golden handwriting along the middle
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = 'italic 400 132px "Snell Roundhand", "Apple Chancery", "Segoe Script", "Brush Script MT", "Lucida Handwriting", cursive';
  const gold = g.createLinearGradient(0, cy - 70, 0, cy + 60); gold.addColorStop(0, '#fbe3a0'); gold.addColorStop(0.45, '#d9a640'); gold.addColorStop(1, '#a8741c');
  g.lineJoin = 'round'; g.strokeStyle = 'rgba(110,70,10,.55)'; g.lineWidth = 7; g.strokeText('A dream', W * 0.53, cy - 4);
  g.shadowColor = 'rgba(255,214,120,.8)'; g.shadowBlur = 10; g.fillStyle = gold; g.fillText('A dream', W * 0.53, cy - 4);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
export function build(parent, r, isBlocked) {
  room = r; blocked = isBlocked; group = new THREE.Group(); group.name = 'TFD_Feathers'; parent.add(group);
  mat = new THREE.MeshBasicMaterial({ map: texture(), transparent: true, alphaTest: 0.04, side: THREE.DoubleSide, depthWrite: false, color: new THREE.Color(1.08, 1.06, 1.02), toneMapped: false });
  const geo = new THREE.PlaneGeometry(LEN, WID);
  for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(geo, mat); m.visible = false; m.renderOrder = 4; group.add(m); pool.push({ m, on: false }); }
}
function spawn() {
  const f = pool.find(p => !p.on); if (!f) return;
  let x = 0, z = 0;
  for (let k = 0; k < 20; k++) { x = room.x0 + 0.7 + rnd() * (room.x1 - room.x0 - 1.4); z = room.z0 + 0.7 + rnd() * (room.z1 - room.z0 - 1.4); if (!blocked(x, z)) break; }   // a free bit of floor
  Object.assign(f, { on: true, x, z, y: room.y0 + room.h - 0.25, t: rnd() * 6, w: 1.5 + rnd() * 0.5, amp: 0.22 + rnd() * 0.18, dir: rnd() * Math.PI * 2, spin: (rnd() - 0.5) * 0.5, below: 0 });
  f.m.visible = true; live.push(f);
}
const _c = new THREE.Vector3();
export function tick(dt, camera, near) {
  if (!group) return;
  if (near) { next -= dt; if (next <= 0) { next += EVERY; spawn(); } }
  if (camera) camera.getWorldPosition(_c);
  for (let i = live.length - 1; i >= 0; i--) {
    const f = live[i]; f.t += dt;
    const s = Math.sin(f.t * f.w), sideways = f.amp * s;   // the falling-leaf rock: sideways out and back, dipping at each end
    f.y -= (FALL * (0.75 + 0.5 * (1 - Math.abs(s)))) * dt;
    const px = f.x + Math.cos(f.dir) * sideways, pz = f.z + Math.sin(f.dir) * sideways;
    f.m.position.set(px, f.y + 0.06 * Math.abs(s), pz);
    if (camera) f.m.lookAt(_c); else f.m.rotation.set(0, 0, 0);   // turned towards you, so "A dream" can be read
    f.m.rotateZ(0.38 * Math.cos(f.t * f.w) + f.spin); f.m.rotateX(0.28 * Math.sin(f.t * f.w * 0.5)); f.m.rotateY(0.3 * Math.sin(f.t * f.w));   // and rocking as it falls
    if (f.y < room.y0 - 0.5) { f.on = false; f.m.visible = false; live.splice(i, 1); }   // through the floor and gone
  }
}
export const count = () => live.length;
export function fastForward(sec, camera) { for (let k = 0; k < sec * 20; k++) tick(0.05, camera, true); }   // for tests
