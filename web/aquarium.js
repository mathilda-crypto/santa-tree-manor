// The aquarium ball pit at the bottom of both cellar stairs (4 Dec), after Mathilda's "Santa Tree Aquarium Ball Pit".
// A long vaulted hall: you come down seven lit steps into a sea of glowing glass balls with little lightning inside them,
// which drift aside as you wade through. Both long walls are glass, with the sea behind: schools of fish, sharks,
// kelp, bubbles and moving light from above, and one more tank across the far end.
import * as THREE from 'three';
import * as Lights from './lights.js';

const PAL = [0x63c9ff, 0xa279ff, 0xf985f0, 0xffd17b, 0x546fff];
const FISH = [0xff8b38, 0xffdf49, 0x33d9fb, 0xff75bd, 0x8b8dff];
const IN = 11.8, OUT = 16.8, END = 42, LEN0 = -5.7;
// 6 Dec: the lift corridor (half width CW, height CH, from the wall back to the lift doors at LIFTZ) and the two stair doors
const CW = 1.2, CH = 2.9, LIFTZ = -8.7, Y0 = 1.12;
export const SD = { x: 7.9, w: 1.8, h: 2.6 };
let liftL = null, liftR = null, liftOpen = 1, liftTarget = 1;
let scene = null, t = 0, seed = 32813;
const rnd = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
let balls = null, ballData = [], fishMesh = null, fishData = [], sharks = [], kelp = null, kelpData = [], bubbles = null, bubbleData = [], beams = [], caustic = null;

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; return tx;
}
const glowTex = () => canvasTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 1, 32, 32, 32); gr.addColorStop(0, 'rgba(255,250,218,1)'); gr.addColorStop(0.15, 'rgba(255,203,113,.9)'); gr.addColorStop(1, 'rgba(255,170,68,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });

// where your feet are: seven steps down from the door, then the floor of the pit
export function floorY(z) { return 1.12 - Math.min(7, Math.max(0, (z + 5.4) / 0.83)) * 0.18; }
export function clamp(x, z) {   // 6 Dec: the wall at the top of the steps, with the corridor and the two doors in it
  x = Math.max(-11.0, Math.min(11.0, x));
  const inCorr = Math.abs(x) < CW - 0.35, atDoor = Math.abs(Math.abs(x) - SD.x) < SD.w / 2 - 0.25;
  const zMin = inCorr ? LIFTZ + 0.45 : atDoor ? -5.6 : -5.3;
  if (z < -5.35 && inCorr) x = Math.max(-(CW - 0.35), Math.min(CW - 0.35, x));   // in the corridor its walls hold you
  return [x, Math.max(zMin, Math.min(40.5, z))];
}
export const inCorridor = (x, z) => z < -5.6 && Math.abs(x) < CW;
export const atLift = (x, z) => z < LIFTZ + 1.4 && Math.abs(x) < CW;
export function doorAt(x, z) { return z < -4.4 && Math.abs(Math.abs(x) - SD.x) < SD.w / 2 + 0.4 ? Math.sign(x) : 0; }
export function liftDoors(open) { liftTarget = open ? 1 : 0; }
export function liftDoorsNow(open) { liftOpen = liftTarget = open ? 1 : 0; }
// the corridor: warm olive panels like the lift in the hall, a parquet floor, little brass lamps, and the lift doors at its end
function buildCorridor(std, add, glow) {
  const len = LEN0 - LIFTZ, mz = (LEN0 + LIFTZ) / 2;
  const tx = (draw, w = 256, h = 256) => canvasTex(w, h, draw);
  const olive = tx((g, W, H) => { const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#716747'); gr.addColorStop(1, '#3d3923'); g.fillStyle = gr; g.fillRect(0, 0, W, H); g.strokeStyle = '#ab8a48'; g.lineWidth = 5; g.strokeRect(W * 0.1, H * 0.08, W * 0.8, H * 0.84); g.lineWidth = 2; g.strokeRect(W * 0.1 + 9, H * 0.08 + 9, W * 0.8 - 18, H * 0.84 - 18); });
  const wallM = std(0xffffff, { map: olive, emissive: 0x2a2614, roughness: 0.6 }), brass = std(0xc5a15a, { metalness: 0.8, roughness: 0.3, emissive: 0x3a2c10 });
  const park = tx((g, W, H) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#7a5634' : '#8d6a42'; g.fillRect(j * W / 4, i * H / 8, W / 4 - 2, H / 8 - 2); } });
  add(new THREE.PlaneGeometry(CW * 2, len), std(0xffffff, { map: park, emissive: 0x1e140a }), 0, Y0 + 0.005, mz, -Math.PI / 2);
  add(new THREE.PlaneGeometry(CW * 2, len), std(0xe8dcc0, { emissive: 0x2e2818, side: THREE.DoubleSide }), 0, Y0 + CH, mz, Math.PI / 2);
  for (const sd of [-1, 1]) add(new THREE.PlaneGeometry(len, CH), wallM, sd * CW, Y0 + CH / 2, mz, 0, -sd * Math.PI / 2);
  // a brass frame round the opening, and lamps on the walls
  add(new THREE.BoxGeometry(CW * 2 + 0.3, 0.16, 0.12), brass, 0, Y0 + CH + 0.08, LEN0 + 0.05);
  for (const sd of [-1, 1]) { add(new THREE.BoxGeometry(0.16, CH, 0.12), brass, sd * (CW + 0.08), Y0 + CH / 2, LEN0 + 0.05);
    const lamp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); lamp.position.set(sd * (CW - 0.08), Y0 + 2.1, mz); lamp.scale.setScalar(0.7); scene.add(lamp); }
  const pl = new THREE.PointLight(0xffd9a0, 6, 7, 1.6); pl.position.set(0, Y0 + 2.5, mz); scene.add(pl);
  // the lift: two sliding doors, and the warm cabin behind them
  const doorTex = tx((g, W, H) => { g.fillStyle = '#4e492d'; g.fillRect(0, 0, W, H); g.strokeStyle = '#b8924c'; g.lineWidth = 6; g.strokeRect(14, 14, W - 28, H - 28); g.lineWidth = 2; g.strokeRect(26, 26, W - 52, H - 52); }, 128, 256);
  const dm = std(0xffffff, { map: doorTex, metalness: 0.3, roughness: 0.5, emissive: 0x1a170c });
  const dg = new THREE.BoxGeometry(CW - 0.02, CH - 0.25, 0.05);
  liftL = add(dg, dm, -CW / 2, Y0 + (CH - 0.25) / 2, LIFTZ + 0.04); liftR = add(dg, dm, CW / 2, Y0 + (CH - 0.25) / 2, LIFTZ + 0.04);
  add(new THREE.BoxGeometry(CW * 2, 0.25, 0.1), brass, 0, Y0 + CH - 0.125, LIFTZ + 0.05);
  const cab = std(0xd8c48e, { emissive: 0x5a4a22, side: THREE.BackSide }); add(new THREE.BoxGeometry(CW * 2 - 0.1, CH - 0.3, 2.2), cab, 0, Y0 + (CH - 0.3) / 2, LIFTZ - 1.12);
  const cl = new THREE.PointLight(0xffe2b0, 4, 4, 1.5); cl.position.set(0, Y0 + 2.3, LIFTZ - 1.1); scene.add(cl);
  // the two doors up the cellar stairs: warm light coming down the steps, a stone frame, and a sign
  for (const sd of [-1, 1]) {
    const x = sd * SD.x;
    add(new THREE.PlaneGeometry(SD.w, SD.h), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.3, 1.0) }), x, Y0 + SD.h / 2 + 0.5, LEN0 - 1.6);
    for (let k = 0; k < 5; k++) add(new THREE.BoxGeometry(SD.w, 0.18, 0.3), std(0x8a8170, { emissive: 0x2a2418 }), x, Y0 + 0.09 + k * 0.18, LEN0 - 0.15 - k * 0.3 + 0.15);   // the first steps up
    for (const e of [-1, 1]) add(new THREE.BoxGeometry(0.5, SD.h + 1, 1.6), std(0x8a8170, { emissive: 0x1a160f }), x + e * (SD.w / 2 + 0.25), Y0 + (SD.h + 1) / 2, LEN0 - 0.8);   // the stairwell's sides
    add(new THREE.BoxGeometry(SD.w + 0.4, 0.22, 0.14), brass, x, Y0 + SD.h + 0.11, LEN0 + 0.06);
    for (const e of [-1, 1]) add(new THREE.BoxGeometry(0.2, SD.h, 0.14), brass, x + e * (SD.w / 2 + 0.1), Y0 + SD.h / 2, LEN0 + 0.06);
    const sign = tx((g, W, H) => { g.fillStyle = '#1b2038'; g.fillRect(0, 0, W, H); g.strokeStyle = '#c5a15a'; g.lineWidth = 4; g.strokeRect(4, 4, W - 8, H - 8); g.fillStyle = '#f6dc9a'; g.font = 'italic 600 34px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('↑ The hall', W / 2, H / 2); }, 256, 72);
    add(new THREE.PlaneGeometry(1.4, 0.4), new THREE.MeshBasicMaterial({ map: sign }), x, Y0 + SD.h + 0.55, LEN0 + 0.08);
  }
  { const sign = tx((g, W, H) => { g.fillStyle = '#1b2038'; g.fillRect(0, 0, W, H); g.strokeStyle = '#c5a15a'; g.lineWidth = 4; g.strokeRect(4, 4, W - 8, H - 8); g.fillStyle = '#f6dc9a'; g.font = 'italic 600 34px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('The lift', W / 2, H / 2); }, 256, 72);
    add(new THREE.PlaneGeometry(1.4, 0.4), new THREE.MeshBasicMaterial({ map: sign }), 0, Y0 + CH + 0.5, LEN0 + 0.08); }
  { const words = 'The ceiling is someone else’s floor';   // 9 Dec: gold words over the lift doors, like the ones in the hall
    const ins = tx((g, W, H) => { let fs = 150; do { g.font = `italic ${fs}px "Snell Roundhand","Brush Script MT","Segoe Script",cursive`; fs -= 6; } while (g.measureText(words).width > W - 80 && fs > 60);
      g.textAlign = 'center'; g.textBaseline = 'middle'; const gr = g.createLinearGradient(0, H / 2 - 60, 0, H / 2 + 60); gr.addColorStop(0, '#6a4508'); gr.addColorStop(0.5, '#2e1a02'); gr.addColorStop(1, '#704a0c');   /* engraved into the brass */
      g.fillStyle = 'rgba(255,240,200,.75)'; g.fillText(words, W / 2, H / 2 + 5); g.fillStyle = gr; g.fillText(words, W / 2, H / 2); }, 2048, 192);
    ins.anisotropy = 8; const m = add(new THREE.PlaneGeometry(2.3, 0.215), new THREE.MeshBasicMaterial({ map: ins, transparent: true, depthWrite: false, toneMapped: false }), 0, Y0 + CH - 0.125, LIFTZ + 0.106); m.name = 'Lift_Inscription'; }   /* on the brass band over the doors */
}

export function build() {
  if (scene) return scene;
  scene = new THREE.Scene(); scene.background = new THREE.Color(0x0b1430); scene.fog = new THREE.FogExp2(0x0b1a33, 0.018);
  scene.add(new THREE.HemisphereLight(0x6fb6ff, 0x1a1030, 0.9));
  const L = END - LEN0, mid = (END + LEN0) / 2;
  const std = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.7 }, o));
  const add = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); scene.add(m); return m; };
  const glow = glowTex();

  // the floor of the pit, the entrance wall and the steps down
  add(new THREE.PlaneGeometry(IN * 2, END - 0.4), std(0x212541, { emissive: 0x0a0c1a }), 0, -0.34, (END + 0.4) / 2, -Math.PI / 2);
  // 6 Dec: the entrance wall has three openings: the corridor to the lift in the middle, and a door each side up the cellar
  // stairs to the hall (they line up with the stairs, as the lift lines up with the lift in the hall)
  { const sh = new THREE.Shape(); sh.moveTo(-IN, -0.4); sh.lineTo(IN, -0.4); sh.lineTo(IN, 7.6); sh.lineTo(-IN, 7.6); sh.closePath();
    const hole = (x0, x1, y0, y1) => { const h = new THREE.Path(); h.moveTo(x0, y0); h.lineTo(x0, y1); h.lineTo(x1, y1); h.lineTo(x1, y0); h.closePath(); sh.holes.push(h); };
    hole(-CW, CW, 1.12, 1.12 + CH); for (const sd of [-1, 1]) hole(sd * SD.x - SD.w / 2, sd * SD.x + SD.w / 2, 1.12, 1.12 + SD.h);
    add(new THREE.ShapeGeometry(sh), std(0x1b2038, { emissive: 0x0b0e1c, side: THREE.DoubleSide }), 0, 0, LEN0); }
  buildCorridor(std, add, glow);
  for (let i = 0; i < 7; i++) {
    const z = -5.4 + i * 0.83, y = 1.12 - i * 0.18;
    add(new THREE.BoxGeometry(IN * 2, 0.18 + i * 0.18 + 0.4, 0.83), std(i % 2 ? 0x4e4c61 : 0x575568, { emissive: 0x15141f }), 0, y - (0.18 + i * 0.18 + 0.4) / 2, z + 0.415);
    for (let k = -4; k <= 4; k++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, transparent: true, opacity: 0.4, depthWrite: false, blending: THREE.AdditiveBlending })); s.position.set(k * 2.35, y + 0.03, z + 0.7); s.scale.setScalar(0.3); scene.add(s); }
  }
  // the vault: a half cylinder with ribs every 4.65 m
  const vaultTex = canvasTex(64, 512, (g, w, h) => { for (let i = 0; i < 20; i++) { g.fillStyle = i % 2 ? '#27263c' : '#2e2c43'; g.fillRect(0, i * h / 20, w, h / 20); } });
  const vault = new THREE.CylinderGeometry(IN, IN, L, 40, 1, true, Math.PI / 2, Math.PI);   // the upper half
  add(vault, std(0xffffff, { map: vaultTex, side: THREE.BackSide, emissive: 0x0b0a16 }), 0, 7, mid, Math.PI / 2, 0, 0);
  for (let i = 0; i <= 10; i++) add(new THREE.TorusGeometry(IN - 0.05, 0.16, 6, 40, Math.PI), std(0x585063, { emissive: 0x15131c }), 0, 7, LEN0 + i * 4.65);
  // end wall above the far tank
  add(new THREE.CircleGeometry(IN, 40, 0, Math.PI), std(0x2a2840, { side: THREE.DoubleSide, emissive: 0x0b0a16 }), 0, 7, END + 0.01, 0, Math.PI, 0);

  // the tanks: deep blue water walls with moving light, a sandy floor, a lid of light
  caustic = canvasTex(256, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1a7fb0'); gr.addColorStop(1, '#063552'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(160,240,255,.18)'; g.lineWidth = 3;
    for (let i = 0; i < 40; i++) { g.beginPath(); let x = rnd() * w, y = rnd() * h * 0.6; g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (rnd() - 0.5) * 60; y += (rnd() - 0.5) * 40; g.lineTo(x, y); } g.stroke(); }
  });
  caustic.wrapS = caustic.wrapT = THREE.RepeatWrapping; caustic.repeat.set(6, 1);
  const water = new THREE.MeshBasicMaterial({ map: caustic, color: new THREE.Color(0.75, 0.9, 1.0) });
  const sand = std(0x2b6074, { emissive: 0x0d2a36 });
  for (const s of [-1, 1]) {
    add(new THREE.PlaneGeometry(L, 8.4), water, s * OUT, 3.95, mid, 0, -s * Math.PI / 2);
    add(new THREE.PlaneGeometry(OUT - IN, L), sand, s * (IN + OUT) / 2, -0.25, mid, -Math.PI / 2);
    add(new THREE.PlaneGeometry(OUT - IN, L), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.35, 0.75, 1.0), side: THREE.DoubleSide }), s * (IN + OUT) / 2, 8.1, mid, Math.PI / 2);
    // glass, base and the posts between the panes, each with a lamp
    add(new THREE.PlaneGeometry(L, 6.72), new THREE.MeshPhysicalMaterial({ color: 0x8fe0ff, transparent: true, opacity: 0.08, roughness: 0.05, side: THREE.DoubleSide, depthWrite: false }), s * IN, 3.79, mid, 0, s * Math.PI / 2);
    add(new THREE.BoxGeometry(0.3, 0.64, L), std(0x333448, { emissive: 0x0c0c14 }), s * IN, 0.12, mid);
    for (let bay = 0; bay <= 11; bay++) {
      const z = LEN0 + bay * 4.2;
      add(new THREE.BoxGeometry(0.3, 7.5, 0.3), std(0x4d4859, { emissive: 0x121019 }), s * (IN - 0.15), 3.72, z);
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); sp.position.set(s * (IN - 0.35), 4.7, z); sp.scale.setScalar(0.6); scene.add(sp);
      for (let i = 0; i < 5; i++) { const g2 = new THREE.Sprite(sp.material); g2.position.set(s * (IN - 0.2), 0.54 + Math.sin(i * 0.7) * 0.09, z + 0.4 + i * 0.84); g2.scale.setScalar(0.2); scene.add(g2); }
      // shafts of light falling into the water
      for (let b = 0; b < 3; b++) {
        const m = add(new THREE.PlaneGeometry(0.4, 7.4), new THREE.MeshBasicMaterial({ color: 0x73eaff, transparent: true, opacity: 0.12, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }), s * (OUT - 1.0 - b * 1.2), 4.4, z + b * 1.35, 0, Math.PI / 2, 0.2);
        beams.push({ m, z0: z + b * 1.35, k: bay + b });
      }
    }
  }
  // the far tank across the end of the hall
  add(new THREE.PlaneGeometry(IN * 2 + 10, 8.4), water, 0, 3.95, END + 5, 0, Math.PI, 0);
  add(new THREE.PlaneGeometry(IN * 2 + 10, 5), sand, 0, -0.4, END + 2.5, -Math.PI / 2);
  add(new THREE.PlaneGeometry(IN * 2, 6.75), new THREE.MeshPhysicalMaterial({ color: 0x8fe0ff, transparent: true, opacity: 0.08, side: THREE.DoubleSide, depthWrite: false }), 0, 3.78, END);
  for (let i = -2; i <= 2; i++) add(new THREE.BoxGeometry(0.14, 6.75, 0.14), std(0x706378, { emissive: 0x15121a }), i * 4.6, 3.78, END);
  const aqL = [];
  for (const [x, z] of [[-6, 10], [6, 10], [-6, 26], [6, 26], [0, 38]]) { const l = new THREE.PointLight(0x7fd6ff, 18, 22, 1.4); l.position.set(x, 6, z); scene.add(l); aqL.push(l); }

  // kelp: blades that sway in the tanks
  const kelpG = new THREE.PlaneGeometry(0.32, 1, 1, 8); kelpG.translate(0, 0.5, 0);
  { const p = kelpG.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i) * (1 - y * 0.85) + Math.sin(y * 5) * 0.06); } kelpG.computeVertexNormals(); }   // a tapering, wavy leaf
  const kelpCols = [0x247f80, 0x39877e, 0x975972];
  kelp = new THREE.InstancedMesh(kelpG, new THREE.MeshStandardMaterial({ roughness: 0.8, side: THREE.DoubleSide, emissive: 0x0b2a2a }), 95 * 3);
  for (let i = 0; i < 95; i++) { const side = rnd() < 0.5 ? -1 : 1, z = rnd() * 40, depth = 1.2 + rnd() * 2.5, h = 0.6 + rnd() * 2.6, ph = rnd() * 6.28;
    for (let j = 0; j < 3; j++) { kelpData.push({ x: side * (IN + depth), z: z + j * 0.15, h: h * (0.78 + j * 0.13), ph: ph + j, side }); kelp.setColorAt(i * 3 + j, new THREE.Color(kelpCols[j])); } }
  scene.add(kelp);
  // bubbles
  const bp = new Float32Array(160 * 3);
  for (let i = 0; i < 160; i++) { const side = rnd() < 0.5 ? -1 : 1; bubbleData.push({ x: side * (12 + rnd() * 3.5), z: rnd() * 46 - 2, y0: rnd() * 7, sp: 0.3 + rnd() * 0.5 }); }
  const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.BufferAttribute(bp, 3));
  bubbles = new THREE.Points(bg, new THREE.PointsMaterial({ map: glow, size: 0.16, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xcff4ff }));
  scene.add(bubbles);

  // fish: one small body shape, instanced, in schools that circle the tanks
  const fishG = (() => {
    const body = new THREE.SphereGeometry(0.5, 10, 6); body.scale(1, 0.55, 0.28);
    const tail = new THREE.BufferGeometry(); tail.setAttribute('position', new THREE.Float32BufferAttribute([-0.42, 0, 0, -0.75, 0.3, 0, -0.75, -0.3, 0], 3)); tail.computeVertexNormals();
    const b = body.toNonIndexed(); const merged = new THREE.BufferGeometry();
    const pos = [...b.attributes.position.array, ...tail.attributes.position.array]; merged.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); merged.computeVertexNormals(); return merged;
  })();
  const fishList = [];
  for (const side of [-1, 1]) for (let school = 0; school < 7; school++) {
    const origin = rnd() * 6.28, depth = 2 + rnd() * 2.2, height = 2.1 + rnd() * 3.5;
    for (let i = 0; i < 18; i++) fishList.push({ side, origin: origin + rnd() * 0.23, depth: depth + rnd() * 0.65, height: height + rnd() * 0.9, size: 0.19 + rnd() * 0.3, color: FISH[school % 5], speed: 0.22 + school * 0.017, phase: rnd() * 6.28 });
  }
  for (let i = 0; i < 42; i++) fishList.push({ side: 0, origin: rnd() * 6.28, depth: 1 + rnd() * 3, height: 2 + rnd() * 4, size: 0.24 + rnd() * 0.2, color: FISH[i % 5], speed: 0.27, phase: rnd() * 6.28 });
  fishMesh = new THREE.InstancedMesh(fishG, new THREE.MeshStandardMaterial({ roughness: 0.4, side: THREE.DoubleSide, emissive: 0x222222 }), fishList.length);
  fishList.forEach((f, i) => fishMesh.setColorAt(i, new THREE.Color(f.color))); fishData = fishList; scene.add(fishMesh);
  // sharks: a longer body, dorsal fin, side fins and a tail that beats
  const sharkMat = std(0x527f9a, { emissive: 0x0e1c26, roughness: 0.5 }), finMat = std(0x3c6785, { side: THREE.DoubleSide, emissive: 0x0a1620 }), belly = std(0xb9dbe2, { emissive: 0x1a2a30 });
  const tri = (pts) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); g.computeVertexNormals(); return g; };
  const mkShark = (o) => {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 10), sharkMat); body.scale.set(1.0, 0.24, 0.24); g.add(body);
    const bel = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 10, 0, Math.PI * 2, Math.PI * 0.55, Math.PI * 0.45), belly); bel.scale.set(0.98, 0.235, 0.235); g.add(bel);
    g.add(new THREE.Mesh(tri([0.12, 0.1, 0, -0.12, 0.4, 0, -0.24, 0.08, 0]), finMat));
    for (const s of [-1, 1]) g.add(new THREE.Mesh(tri([0.22, -0.04, s * 0.08, -0.16, -0.17, s * 0.36, -0.06, -0.07, s * 0.08]), finMat));
    const tail = new THREE.Group(); tail.position.x = -0.46; g.add(tail);
    tail.add(new THREE.Mesh(tri([0, 0, 0, -0.26, 0.26, 0, -0.2, 0, 0, 0, 0, 0, -0.2, 0, 0, -0.24, -0.2, 0]), finMat));
    for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 4), new THREE.MeshBasicMaterial({ color: 0x071420 })); e.position.set(0.4, 0.035, s * 0.06); g.add(e); }
    g.scale.setScalar(o.size); g.userData = Object.assign(o, { tail }); scene.add(g); return g;
  };
  for (const side of [-1, 1]) for (let i = 0; i < 2; i++) sharks.push(mkShark({ side, origin: i * 3.14 + (side + 1) * 0.42, depth: 2.85, height: 4.15 + i * 0.9, size: 3.3 + i * 0.3, speed: 0.16 + i * 0.023, phase: i }));
  sharks.push(mkShark({ side: 0, origin: 1.5, depth: 3.2, height: 4.8, size: 3.8, speed: 0.19, phase: 2 }));

  // the ball pit: glass balls with little lightning inside, in five colours
  const ballTex = canvasTex(256, 128, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5a6a8a'); gr.addColorStop(0.5, '#1a1f3a'); gr.addColorStop(1, '#3a4a6a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.shadowColor = '#fff'; g.shadowBlur = 6;
    for (let j = 0; j < 14; j++) { let x = rnd() * w, y = h / 2 + (rnd() - 0.5) * h * 0.5; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 7; k++) { x += (rnd() - 0.3) * 18; y += (rnd() - 0.5) * 22; g.lineTo(x, y); } g.strokeStyle = j % 2 ? 'rgba(255,255,255,.95)' : 'rgba(210,230,255,.8)'; g.lineWidth = 1.6; g.stroke(); }
    g.shadowBlur = 0; g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.ellipse(w * 0.3, h * 0.22, 14, 4, -0.4, 0, 7); g.fill();
  });
  ballTex.wrapS = THREE.RepeatWrapping;
  const N = 64 * 37;
  balls = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), new THREE.MeshBasicMaterial({ map: ballTex }), N);
  let i = 0;
  for (let row = 0; row < 64; row++) for (let col = 0; col < 37; col++) {
    const b = { x: (col - 18) * 0.62 + (row % 2) * 0.28 + (rnd() - 0.5) * 0.24, z: 1.55 + row * 0.58 + (rnd() - 0.5) * 0.25, r: 0.29 + rnd() * 0.115, ph: rnd() * 6.28, rot: rnd() * 6.28 };
    if (Math.abs(b.x) > IN - 0.3) b.x = Math.sign(b.x) * (IN - 0.3);
    ballData.push(b); balls.setColorAt(i++, new THREE.Color(PAL[(rnd() * 5) | 0]).multiplyScalar(1.5));
  }
  balls.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(balls);
  // a soft glow over the pit
  for (const z of [6, 16, 26, 36]) { const l = new THREE.PointLight(0xa58cff, 10, 14, 1.6); l.position.set(0, 1.2, z); scene.add(l); aqL.push(l); }
  const aqBase = aqL.map(l => l.intensity);
  Lights.register({ id: 'aquaLights', name: 'the aquarium lights', scene: 'aquarium', meshes: [], set: v => aqL.forEach((l, i) => l.intensity = aqBase[i] * (v ? 1 : 0.12)) });
  return scene;
}

const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), S = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
function swimPos(f, a) {
  if (f.side) return [f.side * (11.9 + f.depth + Math.cos(a) * 1.32), f.height + Math.sin(a * 2 + f.phase) * 0.24, 20 + Math.sin(a) * 19.5];
  return [Math.sin(a) * 10.8, f.height + Math.sin(a * 2 + f.phase) * 0.24, 42.5 + f.depth + Math.cos(a) * 1.5];
}
// 5 Dec: click a ball and it jumps up and flies off to somewhere else in the hall (click as many as you like)
export function handleClick(ray) {
  if (!balls) return null;
  const h = ray.intersectObject(balls, false)[0]; if (!h || h.instanceId === undefined || h.distance > 14) return null;
  const b = ballData[h.instanceId]; if (b.fly) return 'Whee!';
  const r = (a, c) => a + Math.random() * (c - a), start = [b.x, 0.2, b.z], path = [start, [b.x + r(-1, 1), r(2.6, 4.2), b.z + r(-1, 1)]];
  for (let k = 0; k < 2 + (Math.random() * 2 | 0); k++) path.push([r(-9.5, 9.5), r(1.6, 5.8), r(3, 38)]);
  const end = [r(-9.5, 9.5), 0.15, r(2, 38)]; path.push([end[0], 1.2, end[2]], end);
  b.fly = { t: 0, dur: 2.4 + path.length * 0.45, path, end };
  return ['Up it goes!', 'Whee!', 'Off it flies!', 'Look at it go!'][Math.random() * 4 | 0];
}
export function tick(dt, player) {
  if (liftL) { liftOpen += Math.sign(liftTarget - liftOpen) * Math.min(Math.abs(liftTarget - liftOpen), dt / 1.1); liftL.position.x = -CW / 2 - liftOpen * (CW - 0.1); liftR.position.x = CW / 2 + liftOpen * (CW - 0.1); }
  if (!scene) return;
  t += dt;
  caustic.offset.x = t * 0.02; caustic.offset.y = Math.sin(t * 0.3) * 0.02;
  for (const b of beams) b.m.position.z = b.z0 + Math.sin(t * 0.56 + b.k) * 0.4;
  // fish
  fishData.forEach((f, i) => {
    const a = f.origin + t * f.speed, p = swimPos(f, a), q = swimPos(f, a + 0.01);
    const yaw = Math.atan2(-(q[2] - p[2]), q[0] - p[0]) + Math.sin(t * 8 + f.phase) * 0.12;
    M.compose(V.set(p[0], p[1], p[2]), Q.setFromEuler(E.set(0, yaw, 0)), S.setScalar(f.size)); fishMesh.setMatrixAt(i, M);
  });
  fishMesh.instanceMatrix.needsUpdate = true;
  for (const g of sharks) {
    const f = g.userData, a = f.origin + t * f.speed, p = swimPos(f, a), q = swimPos(f, a + 0.01);
    g.position.set(p[0], p[1], p[2]); g.rotation.y = Math.atan2(-(q[2] - p[2]), q[0] - p[0]); f.tail.rotation.y = Math.sin(t * 4 + f.phase) * 0.35;
  }
  // kelp
  kelpData.forEach((k, i) => { M.compose(V.set(k.x, -0.25, k.z), Q.setFromEuler(E.set(Math.sin(t * 0.9 + k.ph) * 0.18, Math.PI / 2, -k.side * 0.08 + Math.sin(t * 0.7 + k.ph) * 0.1)), S.set(1, k.h, 1)); kelp.setMatrixAt(i, M); });
  kelp.instanceMatrix.needsUpdate = true;
  const bp = bubbles.geometry.attributes.position;
  bubbleData.forEach((b, i) => bp.setXYZ(i, b.x + Math.sin(t * 2 + i) * 0.05, (b.y0 + t * b.sp) % 7.6, b.z)); bp.needsUpdate = true;
  // the balls bob, flicker and roll away from the visitor
  const px = player ? player.x : 0, pz = player ? player.z : -99;
  ballData.forEach((b, i) => {
    if (b.fly) {   // 5 Dec: a ball you clicked: up it jumps and flies round the hall, then lands somewhere new
      const f = b.fly; f.t += dt / f.dur; const u = Math.min(1, f.t), P = f.path, n = P.length - 1, k = Math.min(n - 1, Math.floor(u * n)), w = u * n - k;
      const p0 = P[Math.max(0, k - 1)], p1 = P[k], p2 = P[k + 1], p3 = P[Math.min(n, k + 2)];
      const cr = (a0, a1, a2, a3) => 0.5 * ((2 * a1) + (-a0 + a2) * w + (2 * a0 - 5 * a1 + 4 * a2 - a3) * w * w + (-a0 + 3 * a1 - 3 * a2 + a3) * w * w * w);
      const fx = cr(p0[0], p1[0], p2[0], p3[0]), fy = cr(p0[1], p1[1], p2[1], p3[1]), fz = cr(p0[2], p1[2], p2[2], p3[2]);
      M.compose(V.set(fx, fy, fz), Q.setFromAxisAngle(up, b.rot + t * 6), S.setScalar(b.r * (1 + 0.25 * Math.sin(u * Math.PI)))); balls.setMatrixAt(i, M);
      if (u >= 1) { b.x = f.end[0]; b.z = f.end[2]; b.fly = null; }
      return;
    }
    const dx = b.x - px, dz = b.z - pz, d = Math.hypot(dx, dz) || 1, push = Math.max(0, 1.23 - d);
    const x = b.x + Math.sin(t * 1.55 + b.ph) * 0.075 + dx / d * push * 0.63, z = b.z + Math.cos(t * 1.4 + b.ph) * 0.06 + dz / d * push * 0.63;
    const y = 0.12 + Math.sin(t * 2.1 + b.ph) * 0.095 + Math.sin(t * 1.7 - b.z * 0.56) * 0.055 + push * 0.21;
    M.compose(V.set(x, y, z), Q.setFromAxisAngle(up, b.rot + t * 0.6), S.setScalar(b.r)); balls.setMatrixAt(i, M);
  });
  balls.instanceMatrix.needsUpdate = true;
  balls.material.map.offset.x = (t * 0.8) % 1;
}
