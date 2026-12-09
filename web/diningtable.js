// 9 Dec: the dining table, laid for eight (Mathilda): you can pick up anything on it and put it somewhere else on the table; tap it
// and a little × lets you clear it away. Cleared things go onto a sideboard that appears by the wall on your left as you come in,
// where a ↩ puts them back. Four tall candles in brass sticks, lit by the candle switch and by the cosier lamp moods (kitchen.js).
import * as THREE from 'three';
import { obstacles } from './siderooms.js';
const KEY = 'stm-dine-v1';
const TX = -14.3, TZ = 2.0;
const TABLE = { x0: TX - 1.38, x1: TX + 1.38, z0: TZ - 0.46, z1: TZ + 0.46, y: 0.81 };
const SB = { x: -11.75, z: 5.52, w: 1.7, d: 0.46, h: 0.8 };
const SIDE = { x0: SB.x - SB.w / 2 + 0.1, x1: SB.x + SB.w / 2 - 0.1, z0: SB.z - SB.d / 2 + 0.07, z1: SB.z + SB.d / 2 - 0.07, y: SB.h + 0.012 };
let M = null, scene = null, sideboard = null, sbOb = null, candleOn = true, candleK = 0, ctx = null;
const items = [], flames = [];
export const candleHits = [];   // kitchen.js: clicking a candle switches the candles
let candleLight = null, saved = {};
try { saved = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) {}
export function materials(m) { M = m; }
export function candles(on) { candleOn = on; }
export function mood(k) { candleK = k; }
function save() { const o = {}; for (const it of items) o[it.id] = [it.on, +it.g.position.x.toFixed(3), +it.g.position.z.toFixed(3)]; try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
function add(id, g, name, yOff) {
  const it = { id, g, name, yOff, home: { x: g.position.x, z: g.position.z }, on: 't' };
  g.traverse(o => { if (o.isMesh) o.userData.dine = it; }); items.push(it);
  const s = saved[id]; if (s) { it.on = s[0]; g.position.x = s[1]; g.position.z = s[2]; }
  place(it); return it;
}
function place(it) { it.g.position.y = (it.on === 's' ? SIDE.y : TABLE.y) + it.yOff; it.g.visible = it.on !== 'gone'; }
function std(c, o = {}) { return new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.6 }, o)); }
function buildSideboard() {
  const g = new THREE.Group(); g.name = 'Dining_Sideboard'; g.position.set(SB.x, 0, SB.z); g.rotation.y = Math.PI;
  const wood = std(0x5a3a22, { roughness: 0.45 }), dark = std(0x3e2716, { roughness: 0.5 }), brass = M ? M.brass : std(0xc9a24e, { metalness: 0.8, roughness: 0.3 });
  const box = (w, h, d, x, y, z, m) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); g.add(b); return b; };
  box(SB.w, 0.035, SB.d + 0.02, 0, SB.h - 0.017, 0, wood);   // the top
  box(SB.w - 0.04, SB.h - 0.2, SB.d - 0.03, 0, 0.18 + (SB.h - 0.2) / 2 - 0.02, 0, dark);   // the body
  for (let i = 0; i < 4; i++) { const x = -SB.w / 2 + 0.02 + (i + 0.5) * (SB.w - 0.04) / 4;   // four doors with brass knobs
    box((SB.w - 0.04) / 4 - 0.012, SB.h - 0.26, 0.012, x, 0.18 + (SB.h - 0.26) / 2, -SB.d / 2 + 0.005, wood);
    const k = new THREE.Mesh(new THREE.SphereGeometry(0.013, 10, 8), brass); k.position.set(x + (i % 2 ? -1 : 1) * 0.15, 0.5, -SB.d / 2 - 0.01); g.add(k); }
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(0.04, 0.17, 0.04, x * (SB.w / 2 - 0.06), 0.085, z * (SB.d / 2 - 0.05), dark);
  g.visible = false; scene.add(g); return g;
}
function showSideboard(on) {
  if (!sideboard) return; sideboard.visible = on;
  if (on && !sbOb) { sbOb = { x0: SB.x - SB.w / 2, x1: SB.x + SB.w / 2, z0: SB.z - SB.d / 2, z1: SB.z + SB.d / 2, level: 0 }; obstacles.push(sbOb); }
  if (!on && sbOb) { const i = obstacles.indexOf(sbOb); if (i >= 0) obstacles.splice(i, 1); sbOb = null; }
}
const anyOnSide = () => items.some(it => it.on === 's');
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
  sideboard = buildSideboard(); showSideboard(anyOnSide());
  if (!document.getElementById('dineCss')) { const st = document.createElement('style'); st.id = 'dineCss'; st.textContent = `
    .dine-x{position:fixed;z-index:6;transform:translate(-50%,-130%);min-width:40px;height:40px;border-radius:20px;border:2px solid #fff;background:#7a1f24;color:#fff;font:600 20px/1 system-ui,sans-serif;
      box-shadow:0 4px 14px #0007;cursor:pointer;padding:0 12px;display:none}.dine-x.on{display:block}.dine-x small{font-size:12px;margin-left:6px;font-weight:500}`; document.head.appendChild(st); }
  xBtn = document.createElement('button'); xBtn.type = 'button'; xBtn.className = 'dine-x'; document.body.appendChild(xBtn);
  xBtn.addEventListener('pointerdown', e => e.stopPropagation());
  xBtn.addEventListener('click', e => { e.stopPropagation(); if (!sel) return; const it = sel; select(null); it.on === 't' ? clear(it) : putBack(it); });
}
// ------------------------------------------------------------------ the × (clear away) and ↩ (put back) button
let xBtn = null, sel = null, selT = 0;
function select(it) { sel = it; selT = it ? 6 : 0; if (!xBtn) return; xBtn.classList.toggle('on', !!it); if (it) { xBtn.innerHTML = it.on === 't' ? `×<small>clear the ${it.name}</small>` : `↩<small>back on the table</small>`; xBtn.setAttribute('aria-label', it.on === 't' ? 'Clear the ' + it.name + ' away' : 'Put the ' + it.name + ' back on the table'); } }
function freeSpot() {   // a free place on the sideboard
  for (let row = 0; row < 3; row++) for (let i = 0; i < 9; i++) { const x = SIDE.x0 + 0.08 + i * (SIDE.x1 - SIDE.x0 - 0.16) / 8, z = SIDE.z0 + 0.06 + row * (SIDE.z1 - SIDE.z0 - 0.12) / 2;
    if (!items.some(o => o.on === 's' && Math.hypot(o.g.position.x - x, o.g.position.z - z) < 0.1)) return { x, z }; }
  return { x: SB.x, z: SB.z };
}
function clear(it) {
  const first = !anyOnSide(); const p = it.id === 'runner' ? { x: SB.x, z: SB.z } : freeSpot();
  it.on = 's'; it.g.position.x = p.x; it.g.position.z = p.z; if (it.id === 'runner') it.g.scale.set(0.55, 1, 1); place(it); showSideboard(true); save();
  if (ctx) ctx.setHint(first ? `The ${it.name} is cleared away – onto the sideboard by the wall` : `The ${it.name} goes onto the sideboard`);
}
function putBack(it) {
  it.on = 't'; it.g.position.x = it.home.x; it.g.position.z = it.home.z; it.g.scale.set(1, 1, 1); place(it); showSideboard(anyOnSide()); save();
  if (ctx) ctx.setHint(`The ${it.name} is back on the table`);
}
export function setAll() { for (const it of items) { it.on = 't'; it.g.position.x = it.home.x; it.g.position.z = it.home.z; it.g.scale.set(1, 1, 1); place(it); } showSideboard(false); save(); }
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
    if (on === 's' && !sideboard.visible) continue;
    _pl.constant = -r.y; if (!ray.ray.intersectPlane(_pl, _p)) continue;
    const x = _p.x + drag.dx, z = _p.z + drag.dz;
    if (within(r, x, z) || (on === it.on && on === 't')) {
      const nx = clampTo(r, x, 'x0', 'x1'), nz = clampTo(r, z, 'z0', 'z1');
      if (Math.hypot(nx - drag.x0, nz - drag.z0) > 0.02) drag.moved = true;
      if (it.on !== on) { it.on = on; it.g.scale.set(1, 1, 1); place(it); }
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
