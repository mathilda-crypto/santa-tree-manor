// 9 Dec: the dining table, laid for eight (Mathilda): you can pick up anything on it and put it somewhere else on the table; tap it
// and a little × lets you clear it away. Cleared things go onto a sideboard that appears by the wall on your left as you come in,
// where a ↩ puts them back. Four tall candles in brass sticks, lit by the candle switch and by the cosier lamp moods (kitchen.js).
import * as THREE from 'three';
import { obstacles } from './siderooms.js';
const KEY = 'stm-dine-v2';   // v2: the sideboard moved to the wall by the door
const TX = -14.3, TZ = 2.0;
const TABLE = { x0: TX - 1.38, x1: TX + 1.38, z0: TZ - 0.46, z1: TZ + 0.46, y: 0.81 };
const SB = { x: -9.5 - 0.25, z: 3.9, w: 1.8, d: 0.46, h: 0.82 };   // 9 Dec (later): against the wall on your left as you come in from the hall, its length along z
const SIDE = { x0: SB.x - SB.d / 2 + 0.07, x1: SB.x + SB.d / 2 - 0.07, z0: SB.z - SB.w / 2 + 0.08, z1: SB.z + SB.w / 2 - 0.08, y: SB.h + 0.002 };
const DRINKS_Z = SB.z + SB.w / 2 - 0.62;   // the bottles stand at the far end
let M = null, scene = null, sideboard = null, sbOb = null, candleOn = true, candleK = 0, ctx = null;
const items = [], flames = [];
export const candleHits = [];   // kitchen.js: clicking a candle switches the candles
let candleLight = null, saved = {};
try { saved = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) {}
export function materials(m) { M = m; }
export function candles(on) { candleOn = on; }
export function mood(k) { candleK = k; }
function save() { const o = {}; for (const it of items) o[it.id] = [it.on, +it.g.position.x.toFixed(3), +it.g.position.z.toFixed(3)]; try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
function add(id, g, name, yOff, homeOn = 't') {
  const it = { id, g, name, yOff, homeOn, home: { x: g.position.x, z: g.position.z, r: g.rotation.y }, on: homeOn };
  g.traverse(o => { if (o.isMesh) o.userData.dine = it; }); items.push(it);
  const s = saved[id]; if (s) { it.on = s[0]; g.position.x = s[1]; g.position.z = s[2]; if (id === 'runner' && it.on === 's') { g.rotation.y = Math.PI / 2; g.scale.set(0.5, 1, 1); } }
  place(it); return it;
}
function place(it) { it.g.position.y = (it.on === 's' ? SIDE.y : TABLE.y) + it.yOff; it.g.visible = it.on !== 'gone'; }
function std(c, o = {}) { return new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.6 }, o)); }
function oakTex(w, h, slats) {   // pale oak like the table: warm honey with fine grain (and the fluted doors)
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  g.fillStyle = '#c69a68'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 90; i++) { const y = Math.random() * h; g.strokeStyle = `rgba(${120 + Math.random() * 40},${80 + Math.random() * 30},${40 + Math.random() * 20},${0.12 + Math.random() * 0.18})`; g.lineWidth = 0.6 + Math.random() * 1.6; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + (Math.random() - 0.5) * 8, w * 0.7, y + (Math.random() - 0.5) * 8, w, y + (Math.random() - 0.5) * 6); g.stroke(); }
  if (slats) for (let x = 0; x < w; x += w / slats) { g.fillStyle = 'rgba(70,40,15,.28)'; g.fillRect(x, 0, 2, h); g.fillStyle = 'rgba(255,235,200,.18)'; g.fillRect(x + 2, 0, 2, h); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function buildSideboard() {   // a pale oak sideboard to match the trestle table: a thick top, fluted doors, a trestle leg at each end
  const g = new THREE.Group(); g.name = 'Dining_Sideboard'; g.position.set(SB.x, 0, SB.z); g.rotation.y = Math.PI / 2;   // its front (local -z) faces into the room
  const oak = std(0xffffff, { map: oakTex(512, 128, 0), roughness: 0.55 }), fluted = std(0xffffff, { map: oakTex(512, 256, 48), roughness: 0.6 }), endOak = std(0xd2a676, { roughness: 0.6 });
  const brass = M.brass || std(0xc9a24e, { metalness: 0.8, roughness: 0.3 });
  const box = (w, h, d, x, y, z, m) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); g.add(b); return b; };
  const W = SB.w, D = SB.d, H = SB.h;
  box(W + 0.04, 0.045, D + 0.03, 0, H - 0.0225, 0, oak);   // the thick top
  box(W - 0.12, H - 0.25, D - 0.06, 0, 0.2 + (H - 0.25) / 2 - 0.02, 0, endOak);   // the carcass
  for (let i = 0; i < 3; i++) { const x = -W / 2 + 0.06 + (i + 0.5) * (W - 0.12) / 3;   // three fluted doors, slim brass pulls
    box((W - 0.12) / 3 - 0.01, H - 0.28, 0.014, x, 0.2 + (H - 0.28) / 2 - 0.01, -D / 2 + 0.024, fluted);
    box(0.012, 0.12, 0.012, x + (W - 0.12) / 6 - 0.05, 0.5, -D / 2 + 0.01, brass); }
  for (const sx of [-1, 1]) {   // trestle legs: two posts on a foot, like the table's
    const ex = sx * (W / 2 - 0.02);
    box(0.06, 0.22, 0.07, ex, 0.11, -D / 2 + 0.07, endOak); box(0.06, 0.22, 0.07, ex, 0.11, D / 2 - 0.07, endOak);
    box(0.07, 0.05, D + 0.02, ex, 0.025, 0, oak); box(0.06, H - 0.07, D - 0.05, ex, (H - 0.045) / 2, 0, oak); }
  scene.add(g); return g;
}
function buildDrinks(sc) {   // three bottles of wine and a carafe of water, with tumblers, at the far end of the sideboard
  const out = [], y = SIDE.y;
  const bottle = (glassCol, label, foil, name) => {
    const g = new THREE.Group(); g.name = name;
    const prof = [[0, 0], [0.036, 0], [0.038, 0.006], [0.038, 0.2], [0.034, 0.22], [0.016, 0.26], [0.013, 0.3], [0.014, 0.315], [0, 0.315]].map(([x, yy]) => new THREE.Vector2(x, yy));
    g.add(new THREE.Mesh(new THREE.LatheGeometry(prof, 24), new THREE.MeshPhysicalMaterial({ color: glassCol, roughness: 0.12, clearcoat: 1, transparent: true, opacity: 0.92 })));
    const lab = new THREE.Mesh(new THREE.CylinderGeometry(0.0385, 0.0385, 0.08, 24, 1, true), std(label, { roughness: 0.8 })); lab.position.y = 0.11; g.add(lab);
    const f = new THREE.Mesh(new THREE.CylinderGeometry(0.0145, 0.0145, 0.05, 16), std(foil, { metalness: 0.6, roughness: 0.35 })); f.position.y = 0.293; g.add(f);
    return g;
  };
  const wines = [[0x1d3a1c, 0xf2e6c8, 0x7a1424, 'red wine'], [0x2a1a14, 0xe9dcc0, 0xb08a3a, 'red wine'], [0xd8e6b0, 0xfaf3df, 0xc9a24e, 'white wine']];
  wines.forEach(([gc, lc, fc, nm], i) => { const g = bottle(gc, lc, fc, 'Wine_Bottle_' + (i + 1)); g.position.set(SB.x + (i === 1 ? 0.06 : -0.06), y, DRINKS_Z + 0.08 + i * 0.13); sc.add(g); out.push({ id: 'wine' + (i + 1), g, name: 'bottle of ' + nm }); });
  { const g = new THREE.Group(); g.name = 'Water_Carafe';   // the water carafe
    const prof = [[0, 0], [0.05, 0], [0.055, 0.01], [0.056, 0.12], [0.04, 0.17], [0.024, 0.2], [0.028, 0.23], [0, 0.23]].map(([x, yy]) => new THREE.Vector2(x, yy));
    const gl = new THREE.Mesh(new THREE.LatheGeometry(prof, 28), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.03, clearcoat: 1, transparent: true, opacity: 0.25, side: THREE.DoubleSide, depthWrite: false })); gl.renderOrder = 2; g.add(gl);
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.048, 0.12, 24), new THREE.MeshPhysicalMaterial({ color: 0xbfe4ff, transparent: true, opacity: 0.35, roughness: 0.05, depthWrite: false })); w.position.y = 0.068; g.add(w);
    g.position.set(SB.x - 0.04, y, DRINKS_Z - 0.18); sc.add(g); out.push({ id: 'carafe', g, name: 'carafe of water' }); }
  for (let i = 0; i < 2; i++) { const g = new THREE.Group(); g.name = 'Water_Glass_' + (i + 1);
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.03, 0.09, 20, 1, true), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.03, transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false })); t.position.y = 0.045; g.add(t);
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.008, 20), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.4 })); b.position.y = 0.004; g.add(b);
    g.position.set(SB.x + 0.1, y, DRINKS_Z - 0.26 + i * 0.12); sc.add(g); out.push({ id: 'tumbler' + (i + 1), g, name: 'water glass' }); }
  return out;
}
function buildPoster(sc) {   // 9 Dec (later): Mathilda's Christmas exhibition poster on the far wall, in a light gold frame
  const W = 0.96, H = 1.28, x = -18.5 + 0.03, y = 1.72, z = 1.9;
  const g = new THREE.Group(); g.name = 'Noel_Poster'; g.position.set(x, y, z); g.rotation.y = Math.PI / 2; sc.add(g);
  const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.93, 0.93, 0.93), toneMapped: false });
  new THREE.TextureLoader().load('st/dining/noel_poster.webp', t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; mat.map = t; mat.needsUpdate = true; });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(W, H), mat); p.position.z = 0.012; g.add(p);
  const gold = std(0xf2d995, { metalness: 0.25, roughness: 0.35, emissive: 0x5a4416 }), lip = std(0xfff0c0, { metalness: 0.2, roughness: 0.3, emissive: 0x6a5420 });
  const F = 0.055, Dp = 0.035;
  for (const [w, h, px, py] of [[W + 2 * F, F, 0, H / 2 + F / 2], [W + 2 * F, F, 0, -H / 2 - F / 2], [F, H, -W / 2 - F / 2, 0], [F, H, W / 2 + F / 2, 0]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, Dp), gold); b.position.set(px, py, Dp / 2); g.add(b); }
  for (const [w, h, px, py] of [[W + 0.012, 0.008, 0, H / 2], [W + 0.012, 0.008, 0, -H / 2], [0.008, H, -W / 2, 0], [0.008, H, W / 2, 0]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.012), lip); b.position.set(px, py, 0.02); g.add(b); }   // a fine inner lip
}
function showSideboard(on) {
  if (!sideboard) return; on = true;   /* 9 Dec (later): the sideboard always stands there now, with the drinks */
  if (on && !sbOb) { sbOb = { x0: SB.x - SB.w / 2, x1: SB.x + SB.w / 2, z0: SB.z - SB.d / 2, z1: SB.z + SB.d / 2, level: 0 }; obstacles.push(sbOb); }
  if (!on && sbOb) { const i = obstacles.indexOf(sbOb); if (i >= 0) obstacles.splice(i, 1); sbOb = null; }
}
const anyOnSide = () => items.some(it => it.on === 's' && it.homeOn === 't');
export function build(sc, extra, context) {
  if (items.length || !M) return; scene = sc; ctx = context || null;
  const lay = (name, x, z) => { const g = new THREE.Group(); g.name = name; g.position.set(x, TABLE.y, z); sc.add(g); return g; };
  { const g = lay('Table_Runner', TX, TZ); const r = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.006, 0.36), M.linen); r.position.y = -0.007; g.add(r); add('runner', g, 'table runner', 0); }
  let n = 0;
  for (const dx of [-1.08, -0.36, 0.36, 1.08]) for (const sz of [-1, 1]) {   // a plate and a bowl at each place
    const g = lay('Place_Setting_' + (++n), TX + dx, TZ + sz * 0.34);
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.11, 0.015, 28), M.plate); p.position.y = 0.0055; g.add(p);
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.05, 0.05, 20), M.stoneware); b.position.y = 0.037; g.add(b);
    add('plate' + n, g, 'plate', 0);
  }
  const wax = M.white || std(0xf4ecdc), brass = M.brass || std(0xc9a24e, { metalness: 0.8, roughness: 0.3 });
  const flameMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.3, 0.45), toneMapped: false, transparent: true });
  const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,200,120,1)'); gr.addColorStop(0.35, 'rgba(255,150,60,.45)'); gr.addColorStop(1, 'rgba(255,120,40,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  let k = 0;
  for (const dx of [-1.15, -0.62, 0.62, 1.15]) {   // four tall candles in brass candlesticks along the runner
    const g = lay('Table_Candle_' + (++k), TX + dx, TZ);
    const pts = [[0.045, 0], [0.046, 0.01], [0.02, 0.025], [0.012, 0.06], [0.016, 0.09], [0.011, 0.12], [0.022, 0.135], [0.022, 0.145], [0, 0.145]].map(([x, y]) => new THREE.Vector2(x, y));
    g.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 20), brass));
    const hgt = 0.22 + (k % 2) * 0.04, c = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.012, hgt, 12), wax); c.position.y = 0.145 + hgt / 2; g.add(c);
    const f = new THREE.Mesh(new THREE.SphereGeometry(0.009, 8, 6), flameMat); f.scale.set(1, 2.4, 1); f.position.y = 0.145 + hgt + 0.022; g.add(f);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending })); halo.scale.set(0.12, 0.16, 1); halo.position.copy(f.position); g.add(halo);
    flames.push({ f, halo, ph: Math.random() * 6 });
    const hs = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), new THREE.MeshBasicMaterial({ visible: false })); hs.position.y = 0.26; g.add(hs); candleHits.push(hs);
    add('candle' + k, g, 'candle', 0);
  }
  candleLight = new THREE.PointLight(0xff9a40, 0, 5.5, 1.6); candleLight.position.set(TX, 1.25, TZ); sc.add(candleLight);
  for (const e of extra || []) add(e.id, e.g, e.name, e.g.position.y - TABLE.y);
  sideboard = buildSideboard(); showSideboard(true);
  for (const d of buildDrinks(sc)) add(d.id, d.g, d.name, 0, 's');
  buildPoster(sc);
  if (!document.getElementById('dineCss')) { const st = document.createElement('style'); st.id = 'dineCss'; st.textContent = `
    .dine-x{position:fixed;z-index:6;transform:translate(-50%,-130%);min-width:40px;height:40px;border-radius:20px;border:2px solid #fff;background:#7a1f24;color:#fff;font:600 20px/1 system-ui,sans-serif;
      box-shadow:0 4px 14px #0007;cursor:pointer;padding:0 12px;display:none}.dine-x.on{display:block}.dine-x small{font-size:12px;margin-left:6px;font-weight:500}`; document.head.appendChild(st); }
  xBtn = document.createElement('button'); xBtn.type = 'button'; xBtn.className = 'dine-x'; document.body.appendChild(xBtn);
  xBtn.addEventListener('pointerdown', e => e.stopPropagation());
  xBtn.addEventListener('click', e => { e.stopPropagation(); if (!sel) return; const it = sel; select(null); it.on !== it.homeOn ? putBack(it) : clear(it); });
}
// ------------------------------------------------------------------ the × (clear away) and ↩ (put back) button
let xBtn = null, sel = null, selT = 0;
function select(it) { if (it && it.homeOn === 's' && it.on === 's') it = null;   /* the drinks at home on the sideboard need no button */
  if (it && it.id.startsWith('cookie') && it.on === 't') it = null;   /* 9 Dec (later): no × for the cookies – they go once their fortune is read */
  sel = it; selT = it ? 6 : 0; if (!xBtn) return; xBtn.classList.toggle('on', !!it); if (!it) return;
  const back = it.on !== it.homeOn, where = it.homeOn === 's' ? 'on the sideboard' : 'on the table';
  xBtn.innerHTML = back ? `↩<small>back ${where}</small>` : `×<small>clear the ${it.name}</small>`; xBtn.setAttribute('aria-label', back ? `Put the ${it.name} back ${where}` : `Clear the ${it.name} away`); }
function freeSpot() {   // a free place on the sideboard, short of the drinks
  for (let i = 0; i < 9; i++) for (let row = 0; row < 2; row++) { const z = SIDE.z0 + 0.06 + i * (DRINKS_Z - 0.4 - SIDE.z0 - 0.06) / 8, x = SIDE.x0 + 0.08 + row * (SIDE.x1 - SIDE.x0 - 0.16);
    if (!items.some(o => o.on === 's' && Math.hypot(o.g.position.x - x, o.g.position.z - z) < 0.12)) return { x, z }; }
  return { x: SB.x, z: SB.z - 0.3 };
}
function clear(it) {
  const first = !anyOnSide(); const p = it.id === 'runner' ? { x: SB.x, z: SB.z } : freeSpot();
  it.on = 's'; it.g.position.x = p.x; it.g.position.z = p.z; if (it.id === 'runner') { it.g.scale.set(0.5, 1, 1); it.g.rotation.y = Math.PI / 2; } place(it); showSideboard(true); save();
  if (ctx) ctx.setHint(first ? `The ${it.name} is cleared away – onto the sideboard by the wall` : `The ${it.name} goes onto the sideboard`);
}
function putBack(it) {
  it.on = it.homeOn; it.g.position.x = it.home.x; it.g.position.z = it.home.z; it.g.rotation.y = it.home.r; it.g.scale.set(1, 1, 1); place(it); save();
  if (ctx) ctx.setHint(`The ${it.name} is back ${it.homeOn === 's' ? 'on the sideboard' : 'on the table'}`);
}
export function setAll() { for (const it of items) { it.on = it.homeOn; it.g.position.x = it.home.x; it.g.position.z = it.home.z; it.g.rotation.y = it.home.r; it.g.scale.set(1, 1, 1); place(it); } save(); }
// ------------------------------------------------------------------ dragging
const _pl = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), _p = new THREE.Vector3();
let drag = null;
function pick(ray) {
  const meshes = []; for (const it of items) if (it.g.visible) it.g.traverse(o => { if (o.isMesh && o.visible !== false) meshes.push(o); });
  const all = ray.intersectObjects(meshes, false).filter(h => h.object.userData.dine);
  if (!all.length || all[0].distance > 5) return null;
  const top = all.find(h => h.object.userData.dine.id !== 'runner') || all[0];   // the runner is under everything
  return top.distance < all[0].distance + 0.12 ? top : all[0];
}
export function hitDist(ray) { const h = pick(ray); return h ? h.distance : Infinity; }
export function grab(ray) {
  const h = pick(ray); if (!h) return false; const it = h.object.userData.dine;
  _pl.constant = -(it.on === 's' ? SIDE.y : TABLE.y); if (!ray.ray.intersectPlane(_pl, _p)) return false;
  drag = { it, dx: it.g.position.x - _p.x, dz: it.g.position.z - _p.z, moved: false, x0: it.g.position.x, z0: it.g.position.z };
  return true;
}
const within = (r, x, z) => x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1;
const clampTo = (r, v, a, b) => Math.max(r[a], Math.min(r[b], v));
export function move(ray) {
  if (!drag) return; const it = drag.it;
  for (const [on, r] of [['t', TABLE], ['s', SIDE]]) {
    _pl.constant = -r.y; if (!ray.ray.intersectPlane(_pl, _p)) continue;
    const x = _p.x + drag.dx, z = _p.z + drag.dz;
    if (within(r, x, z) || (on === it.on && on === 't')) {
      const nx = clampTo(r, x, 'x0', 'x1'), nz = clampTo(r, z, 'z0', 'z1');
      if (Math.hypot(nx - drag.x0, nz - drag.z0) > 0.02) drag.moved = true;
      if (it.on !== on) { it.on = on; it.g.scale.set(1, 1, 1); it.g.rotation.y = on === 's' && it.id === 'runner' ? Math.PI / 2 : it.home.r; if (it.id === 'runner' && on === 's') it.g.scale.set(0.5, 1, 1); place(it); }
      it.g.position.x = nx; it.g.position.z = nz; return;
    }
  }
}
// pointer up: null when it was not moved (so the click goes on, e.g. to crack a cookie), else a hint
export function drop() {
  if (!drag) return null; const d = drag; drag = null;
  if (!d.moved) { select(d.it); return null; }
  showSideboard(anyOnSide()); save(); select(d.it);
  return d.it.on === 's' ? `The ${d.it.name} is on the sideboard` : `You moved the ${d.it.name}`;
}
export const dragging = () => !!drag;
// ------------------------------------------------------------------ every frame
const _v = new THREE.Vector3();
export function tick(dt, camera, here) {
  const lit = candleOn || candleK >= 0.9, k = lit ? Math.max(candleK, candleOn ? 0.5 : 0) : 0, t = performance.now() / 1000;
  for (const f of flames) { const fl = 1 + 0.12 * Math.sin(t * 11 + f.ph) + 0.07 * Math.sin(t * 23 + f.ph * 2); f.f.visible = f.halo.visible = lit; f.f.scale.y = 2.4 * fl; f.halo.material.opacity = Math.min(1, 0.45 + k * 0.45) * fl; }
  if (candleLight) candleLight.intensity = lit ? k * 3.2 * (1 + 0.08 * Math.sin(t * 13)) : 0;
  if (sel) { selT -= dt; if (selT <= 0 || !here) select(null); else if (xBtn && camera) {
    sel.g.getWorldPosition(_v); _v.y += 0.12; _v.project(camera);
    if (_v.z > 1) { xBtn.style.display = 'none'; } else { xBtn.style.display = ''; xBtn.style.left = ((_v.x + 1) / 2 * innerWidth) + 'px'; xBtn.style.top = ((1 - _v.y) / 2 * innerHeight) + 'px'; } } }
}
export const state = () => items.map(it => it.id + ':' + it.on);
