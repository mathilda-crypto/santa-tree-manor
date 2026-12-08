// 8 Dec: in the Think, Feel & Dream room, big white feathers sail down from the ceiling (Mathilda): every 5 seconds one starts
// somewhere new, rocks gently from side to side like a falling feather, and well above the furniture breaks up into white pixels. Along its middle, in
// golden handwriting, "A dream". The feather turns towards you as it falls, so the words can be read. Painted here (no files).
import * as THREE from 'three';

const EVERY = 5, FALL = 0.36, LEN = 1.25, WID = 0.47;   // seconds between feathers, metres a second, size
let room = null, blocked = null, group = null, mat = null, pool = [], live = [], next = 0.5, rnd = Math.random;
// 8 Dec: well above the furniture each feather breaks up into little white pixels that drift off and fade (Mathilda), so it
// never passes through the sofas, the table or the flowers
const DISSOLVE_AT = 1.45, DISSOLVE_T = 1.4, SPARKS = 900;
let sparks = null, sp = null, spN = 0;

function texture() {
  const W = 1024, H = 388, cy = H / 2;
  const vane = x => { const u = (x - 70) / (W - 110); return u < 0 || u > 1 ? 0 : Math.pow(Math.sin(Math.PI * Math.pow(u, 0.8)), 0.7) * (cy - 22) * (u < 0.15 ? u / 0.15 : 1); };
  const layer = document.createElement('canvas'); layer.width = W; layer.height = H; const v = layer.getContext('2d');
  // the vanes: many fine barbs curving back from the shaft, each fading out towards its tip, so the edge is soft and wispy
  for (const side of [-1, 1]) for (let x = 78; x < W - 36; x += 1.15) {
    let h = vane(x) * (side < 0 ? 1 : 0.86) * (0.9 + 0.1 * Math.sin(x * 0.07));
    if (Math.random() < 0.06) h *= 1.15 + Math.random() * 0.25;   // a stray longer wisp
    if ((side > 0 && x > 520 && x < 532) || (side < 0 && x > 700 && x < 712)) h *= 0.55;   // the little splits in the vane
    if (h < 2) continue;
    const ex = x + h * 0.62 + (Math.random() - 0.5) * 6, ey = cy + side * h, gr = v.createLinearGradient(x, cy, ex, ey), a = 0.6 + Math.random() * 0.35;
    gr.addColorStop(0, `rgba(250,250,252,${a})`); gr.addColorStop(0.6, `rgba(247,247,250,${a * 0.75})`); gr.addColorStop(1, 'rgba(245,245,250,0)');
    v.strokeStyle = gr; v.lineWidth = 1.1 + Math.random() * 0.9;
    v.beginPath(); v.moveTo(x, cy); v.quadraticCurveTo(x + h * 0.32, cy + side * h * 0.55, ex, ey); v.stroke();
  }
  // down at the quill end
  for (let i = 0; i < 260; i++) { const a = Math.random() * 6.28, r = 10 + Math.random() * 60, gr = v.createLinearGradient(80, cy, 80 + Math.cos(a) * r, cy + Math.sin(a) * r); gr.addColorStop(0, 'rgba(252,252,255,.6)'); gr.addColorStop(1, 'rgba(252,252,255,0)'); v.strokeStyle = gr; v.lineWidth = 1; v.beginPath(); v.moveTo(80 + Math.random() * 30, cy); v.quadraticCurveTo(80 + Math.cos(a) * r * 0.4 + 10, cy + Math.sin(a) * r * 0.7, 80 + Math.cos(a) * r, cy + Math.sin(a) * r); v.stroke(); }
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  try { g.filter = 'blur(5px)'; g.globalAlpha = 0.85; g.drawImage(layer, 0, 0); g.filter = 'none'; g.globalAlpha = 1; } catch (e) {}   // a soft halo of fluff round the edge
  g.drawImage(layer, 0, 0);
  const sh = g.createLinearGradient(20, 0, W - 30, 0); sh.addColorStop(0, '#d9cfbd'); sh.addColorStop(0.3, '#f4efe4'); sh.addColorStop(1, 'rgba(251,248,242,.4)');
  g.strokeStyle = sh; g.lineCap = 'round'; g.lineWidth = 6; g.beginPath(); g.moveTo(16, cy + 3); g.quadraticCurveTo(W * 0.5, cy - 9, W - 40, cy - 2); g.stroke();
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
  mat = new THREE.MeshBasicMaterial({ map: texture(), transparent: true, alphaTest: 0.01, side: THREE.DoubleSide, depthWrite: false, color: new THREE.Color(1.08, 1.06, 1.02), toneMapped: false });
  const geo = new THREE.PlaneGeometry(LEN, WID);
  for (let i = 0; i < 6; i++) {
    const mm = mat.clone(), u = { value: 0 }; mm.map = mat.map;
    mm.onBeforeCompile = sh => { sh.uniforms.uDis = u; sh.fragmentShader = 'uniform float uDis;\n' + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n  { float hs = fract(sin(dot(floor(vMapUv * vec2(110.0, 42.0)), vec2(12.9898, 78.233))) * 43758.5453); if (hs < uDis) discard; if (hs < uDis + 0.08) diffuseColor.rgb = vec3(1.25); }'); };   /* the feather breaks up block by block, the edges of the holes lit white */
    const m = new THREE.Mesh(geo, mm); m.visible = false; m.renderOrder = 4; group.add(m); pool.push({ m, on: false, u });
  }
  // the white pixels it breaks into
  const pg = new THREE.BufferGeometry(); sp = { pos: new Float32Array(SPARKS * 3), col: new Float32Array(SPARKS * 3), vel: new Float32Array(SPARKS * 3), life: new Float32Array(SPARKS) };
  pg.setAttribute('position', new THREE.BufferAttribute(sp.pos, 3)); pg.setAttribute('color', new THREE.BufferAttribute(sp.col, 3));
  sparks = new THREE.Points(pg, new THREE.PointsMaterial({ size: 0.022, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  sparks.frustumCulled = false; group.add(sparks);
}
function spawn() {
  const f = pool.find(p => !p.on); if (!f) return;
  let x = 0, z = 0;
  for (let k = 0; k < 20; k++) { x = room.x0 + 0.7 + rnd() * (room.x1 - room.x0 - 1.4); z = room.z0 + 0.7 + rnd() * (room.z1 - room.z0 - 1.4); if (!blocked(x, z)) break; }   // a free bit of floor
  f.u.value = 0; Object.assign(f, { dis: 0, on: true, x, z, y: room.y0 + room.h - 0.25, t: rnd() * 6, w: 1.5 + rnd() * 0.5, amp: 0.22 + rnd() * 0.18, dir: rnd() * Math.PI * 2, spin: (rnd() - 0.5) * 0.5, below: 0 });
  f.m.visible = true; live.push(f);
}
const _c = new THREE.Vector3();
export function tick(dt, camera, near) {
  if (!group) return;
  if (near) { next -= dt; if (next <= 0) { next += EVERY; spawn(); } }
  if (camera) camera.getWorldPosition(_c);
  tickSparks(dt);
  for (let i = live.length - 1; i >= 0; i--) {
    const f = live[i]; f.t += dt;
    const s = Math.sin(f.t * f.w), sideways = f.amp * s;   // the falling-leaf rock: sideways out and back, dipping at each end
    f.y -= (FALL * (0.75 + 0.5 * (1 - Math.abs(s)))) * dt * (1 - 0.6 * f.dis);
    const px = f.x + Math.cos(f.dir) * sideways, pz = f.z + Math.sin(f.dir) * sideways;
    f.m.position.set(px, f.y + 0.06 * Math.abs(s), pz);
    if (camera) f.m.lookAt(_c); else f.m.rotation.set(0, 0, 0);   // turned towards you, so "A dream" can be read
    f.m.rotateZ(0.38 * Math.cos(f.t * f.w) + f.spin); f.m.rotateX(0.28 * Math.sin(f.t * f.w * 0.5)); f.m.rotateY(0.3 * Math.sin(f.t * f.w));   // and rocking as it falls
    if (f.y < room.y0 + DISSOLVE_AT || f.dis > 0) {   // breaking up into white pixels, well above the furniture
      const before = f.dis; f.dis = Math.min(1, f.dis + dt / DISSOLVE_T); f.u.value = f.dis * 1.08;
      f.m.updateMatrixWorld(); const n = Math.round((f.dis - before) * 150);
      for (let k = 0; k < n; k++) emit(f.m, (rnd() - 0.5) * LEN * 0.9, (rnd() - 0.5) * WID * 0.6);
      if (f.dis >= 1) { f.on = false; f.m.visible = false; live.splice(i, 1); }
    }
  }
}
const _p = new THREE.Vector3();
function emit(mesh, lx, ly) {
  const i = spN; spN = (spN + 1) % SPARKS; _p.set(lx, ly, 0).applyMatrix4(mesh.matrixWorld);
  sp.pos[i * 3] = _p.x; sp.pos[i * 3 + 1] = _p.y; sp.pos[i * 3 + 2] = _p.z;
  sp.vel[i * 3] = (rnd() - 0.5) * 0.25; sp.vel[i * 3 + 1] = -0.05 + rnd() * 0.22; sp.vel[i * 3 + 2] = (rnd() - 0.5) * 0.25; sp.life[i] = 1;
}
function tickSparks(dt) {
  if (!sparks) return; let any = false;
  for (let i = 0; i < SPARKS; i++) { if (sp.life[i] <= 0) continue; any = true;
    sp.life[i] = Math.max(0, sp.life[i] - dt / 1.6); const l = sp.life[i], tw = 0.7 + 0.3 * Math.sin(i * 7.1 + l * 30);
    sp.pos[i * 3] += sp.vel[i * 3] * dt; sp.pos[i * 3 + 1] += sp.vel[i * 3 + 1] * dt; sp.pos[i * 3 + 2] += sp.vel[i * 3 + 2] * dt;
    sp.col[i * 3] = sp.col[i * 3 + 1] = l * tw * 1.1; sp.col[i * 3 + 2] = l * tw * 1.15; }
  if (any) { sparks.geometry.attributes.position.needsUpdate = true; sparks.geometry.attributes.color.needsUpdate = true; }
}
export const count = () => live.length;
export function fastForward(sec, camera) { for (let k = 0; k < sec * 20; k++) tick(0.05, camera, true); }   // for tests
