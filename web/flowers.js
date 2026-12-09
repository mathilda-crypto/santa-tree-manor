// Flower arrangements (5 Dec), made in Blender from Mathilda's six pictures (st/flowers/Flower_Set.json). There are four
// places in the hall: two at the front of the balcony and two inside the front doors. Click an arrangement to choose
// another for that place (like the paintings); press and drag one on the balcony to move it anywhere on the balcony.
// The remote can set all four at once. Standard: the original bouquets on the balcony, nothing by the doors.
import * as THREE from 'three';
import { load } from './roomsets.js';
import { greeneryReady } from './kitchen.js';
const KEY = 'stm-manor-flowers2';
export const SETS = [['blush', 'Blush roses and copper beech'], ['crimson', 'Crimson amaryllis in stone'], ['ice', 'Ice-blue delphiniums in glass'],
  ['spruce', 'Norway spruce in a mossy pot'], ['white', 'White amaryllis urn'], ['plum', 'Plum callas in amber glass'], ['olive', 'Olive tree in an antique gold urn']].map(([key, name]) => ({ key, name }));
const CHOICES = [{ key: 'original', name: 'The original bouquet' }, ...SETS, { key: 'greenery', name: 'Berry greenery in stoneware' }, { key: 'none', name: 'No flowers here' }];   // 7 Dec: the greenery from the kitchen and dining room too
let greenery = null; greeneryReady.then(o => { greenery = o; rebuild(); });
const DEF = [[-2.7, 3.6, -6.05, 0.25, 'original'], [2.7, 3.6, -6.05, -0.25, 'original'], [-2.55, 0, 5.1, Math.PI - 0.3, 'none'], [2.55, 0, 5.1, Math.PI + 0.3, 'none'],
  [-14.8, 0.935, -6.2, 0.4, 'original', 1, 0.42], [-14.3, 0.81, 2.0, 0, 'original', 1, 0.42],   // 7 Dec: and one on the kitchen island and one on the dining table (they stay put, smaller)
  [-16.55, 0.02, -0.15, 0.6, 'original', 1, 0.75],
  // 7 Dec: the Christmas salon and the library: where the amaryllis and the coffee-table plant stood, the balcony's arrangement, changeable
  [15.72, 0.465, 1.56, 0.3, 'original', 1, 0.3], [11.3, 0.8, 5.68, Math.PI, 'original', 1, 0.3], [16.7, 0.8, 5.68, Math.PI, 'original', 1, 0.3],
  [13.75, 0.465, -8.6, 0.2, 'original', 1, 0.3], [15.75, 0.62, -10.55, 0.4, 'original', 1, 0.36], [11.3, 0.8, -11.28, 0, 'original', 1, 0.3], [16.7, 0.8, -11.28, 0, 'original', 1, 0.3],
  [14.5, 3.6 + 0.47, 2.0, 0.3, 'original', 1, 0.3]];   // 8 Dec: on the marble table in the Think, Feel & Dream room, in place of the roses   // 7 Dec: the big pot by the dining-room stove: the balcony's bouquet too (its old berry greenery is still a choice)
const BALCONY = { x0: -8.6, x1: 8.6, z0: -11.8, z1: -6.1 };   // where a balcony arrangement may stand

const SIZES = [1, 1.6, 1.6 * 1.4], SIZE_NAMES = ['Small', 'Medium', 'Large'];
let spots = DEF.map(([x, y, z, ry, k, table, sc]) => ({ x, y, z, ry, k, table: !!table, sc: sc || 1 }));
try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (Array.isArray(s) && s.length >= 4) s.forEach((q, i) => { if (i < 4) spots[i] = q; else if (spots[i]) { spots[i].k = q.k; spots[i].size = q.size || 0; } }); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(spots)); } catch (e) {} };
try { if (!localStorage.getItem(KEY + '-pot')) { if (spots[6] && spots[6].k === 'greenery') spots[6].k = 'original'; localStorage.setItem(KEY + '-pot', '1'); save(); } } catch (e) {}   // 7 Dec: once, the stove pot changes to the bouquet
let ctx = null, group = null, bouquetTex = null, set = null, olive = null, picker = null, carrying = null;
const GROUND = { x0: -8.6, x1: 8.6, z0: -9.4, z1: 5.3 };   // where an arrangement may stand on the hall floor
export function get() { const ks = new Set(spots.map(s => s.k)); return ks.size === 1 ? [...ks][0] : spots.every((s, i) => s.k === DEF[i][4]) ? '' : 'mixed'; }
export function setAll(k) { spots.forEach((s, i) => s.k = !k ? DEF[i][4] : k); save(); rebuild(); }
export { setAll as set };
export function hallReady(c) {
  ctx = c; group = new THREE.Group(); group.name = 'Flower_Arrangements'; c.scene.add(group);
  new THREE.TextureLoader().load('st/hall/bouquet.webp', t => { t.colorSpace = THREE.SRGBColorSpace; bouquetTex = t; rebuild(); });
  buildPicker(); rebuild();
}
function tune(o) {
  o.traverse(m => { if (!m.isMesh) return; const mt = m.material;
    if (!mt.userData.tuned) { mt.userData.tuned = true; mt.roughness = 1; mt.metalness = 0; mt.emissiveMap = mt.map; mt.emissive = new THREE.Color(0.62, 0.6, 0.58);
      if (/^Flowers_/.test(mt.name)) { mt.alphaTest = 0.45; mt.transparent = false; mt.side = THREE.DoubleSide; } } });
}
let urnTex = null;
export const OLIVE_K = 0.83;   // 7 Dec: Mathilda's new olive tree (Blender: flowers/new_7dec/Olive_Tree_3D.blend) is 2.2 m as made; this keeps it the old tree's height
export function tuneOlive(o) {   // the urn's mottled gold over stone; the narrow leaves seen from both sides
  if (!urnTex) { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#b9ab92'; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2600; i++) { const v = Math.random(); g.fillStyle = v > 0.6 ? `rgba(214,170,82,${0.15 + Math.random() * 0.35})` : v > 0.3 ? `rgba(120,110,95,${Math.random() * 0.25})` : `rgba(240,230,210,${Math.random() * 0.25})`; const r = 1 + Math.random() * 5; g.beginPath(); g.arc(Math.random() * 256, Math.random() * 256, r, 0, 7); g.fill(); }
    urnTex = new THREE.CanvasTexture(c); urnTex.colorSpace = THREE.SRGBColorSpace; urnTex.wrapS = urnTex.wrapT = THREE.RepeatWrapping; }
  o.traverse(m => { if (!m.isMesh) return; const mt = m.material; if (mt.userData.tuned) return; mt.userData.tuned = true;
    if (mt.name === 'Olive_Urn') { mt.map = urnTex; mt.color.set(0xffffff); mt.roughness = 0.75; mt.emissive = new THREE.Color(0.32, 0.29, 0.24); mt.emissiveMap = urnTex; }
    else if (/Leaf|leaves/.test(mt.name)) { mt.side = THREE.DoubleSide; mt.emissive = mt.color.clone().multiplyScalar(0.28); }
    else if (/Gold|gold/.test(mt.name)) { mt.emissive = new THREE.Color(0.25, 0.17, 0.05); mt.roughness = Math.min(mt.roughness, 0.35); }
    else mt.emissive = mt.color.clone().multiplyScalar(0.4); });
}
function rebuild() {
  if (!ctx) return;
  ctx.blockers.splice(0, ctx.blockers.length, ...ctx.blockers.filter(b => !b.flowers));
  group.clear();
  const needSet = spots.some(s => s.k !== 'original' && s.k !== 'none' && s.k !== 'olive' && s.k !== 'greenery');
  if (needSet && !set) { load('Flower_Set', 'flowers').then(sc => { set = sc; rebuild(); }); }
  if (spots.some(s => s.k === 'olive') && !olive) { load('Olive_Set', 'flowers').then(sc => { olive = sc; rebuild(); }); }
  spots.forEach((s, i) => {
    const holder = new THREE.Group(); holder.position.set(s.x, s.y, s.z); holder.rotation.y = s.ry; holder.userData.spot = i; holder.scale.setScalar(SIZES[s.size || 0]); group.add(holder);   /* 8 Dec: small (as it was), medium 60 % bigger, large 40 % bigger than medium */
    if (s.k === 'none') return;
    if (s.k === 'original') {
      if (!bouquetTex) return;
      const h = 1.5 * (s.table ? s.sc * 1.15 : 1), w = h * bouquetTex.image.width / bouquetTex.image.height;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h).translate(0, h / 2, 0), new THREE.MeshBasicMaterial({ map: bouquetTex, alphaTest: 0.35, side: THREE.DoubleSide, color: new THREE.Color(0.92, 0.9, 0.88) }));
      m.userData.billboard = true; holder.add(m);
    } else if (s.k === 'olive') {   // 5 Dec: the olive tree in its antique gold urn (Blender, olive_a.py)
      if (!olive) return; const o = olive.getObjectByName('Flowers_olive').clone(true); tuneOlive(o); o.scale.setScalar(OLIVE_K * (s.table ? s.sc * 0.8 : 1)); holder.add(o);
    } else if (s.k === 'greenery') {
      if (!greenery) return; const o = greenery.clone(true); o.scale.setScalar(s.sc < 0.5 ? 0.9 : 1.6); holder.add(o);
    } else if (set) {
      const src = set.getObjectByName('Flowers_' + s.k); if (!src) return;
      const o = src.clone(true); o.scale.setScalar(s.table ? s.sc * 1.15 : s.y > 1 ? 1.1 : 1.15); tune(o); holder.add(o);
    }
    holder.traverse(m => { if (m.isMesh) m.userData.flowerSpot = i; });
    if (carrying !== i && !s.table) ctx.blockers.push({ x: s.x, z: s.z, r: 0.42 * Math.min(1.5, SIZES[s.size || 0]), level: s.y > 1 ? 1 : 0, flowers: true });
  });
}
// the original bouquet is a flat picture: keep it turned to the visitor
// 9 Dec: an arrangement standing on a side table that can be moved goes with it (until you lift the flowers off yourself)
const follows = [];
export function follow(x, z, obj, r = 0.15) {
  const i = spots.findIndex(s => Math.abs(s.x - x) < r && Math.abs(s.z - z) < r); if (i < 0) return;
  follows.push({ i, obj, ox: spots[i].x - x, oz: spots[i].z - z, px: x, pz: z });
}
const _fw = new THREE.Vector3();
function tickFollows() {
  for (let k = follows.length - 1; k >= 0; k--) { const f = follows[k], s = spots[f.i]; f.obj.getWorldPosition(_fw);
    if (Math.abs(_fw.x - f.px) < 1e-4 && Math.abs(_fw.z - f.pz) < 1e-4) continue;
    if (Math.hypot(s.x - (f.px + f.ox), s.z - (f.pz + f.oz)) > 0.05) { follows.splice(k, 1); continue; }   // moved off the table by hand: it stays where it was put
    s.x = _fw.x + f.ox; s.z = _fw.z + f.oz; f.px = _fw.x; f.pz = _fw.z; const h = group && group.children[f.i]; if (h) h.position.set(s.x, s.y, s.z); }
}
export function tick(camera, eye = 1.65) {
  tickFollows();
  if (group && carrying !== null) {   // carried: just in front of you, at your feet's height
    const h = group.children[carrying], fx = -Math.sin(camera.rotation.y), fz = -Math.cos(camera.rotation.y);
    if (h) { h.position.set(camera.position.x + fx * 1.0, camera.position.y - eye + 0.35, camera.position.z + fz * 1.0); h.rotation.y = camera.rotation.y; }
  }
  if (group) group.traverse(m => { if (m.userData.billboard) { const p = m.getWorldPosition(new THREE.Vector3()); m.rotation.y = Math.atan2(camera.position.x - p.x, camera.position.z - p.z) - m.parent.rotation.y; } }); }
// ---- press on an arrangement: a drag moves it (on the balcony), a click opens the choice for that place
let grabbed = null;
const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -3.6), hit = new THREE.Vector3();
export function hitDist(ray) { if (!group) return Infinity; const h = ray.intersectObject(group, true).find(x => x.object.userData.flowerSpot !== undefined); return h ? h.distance : Infinity; }   // 9 Dec (later)
export function grab(ray, level) {
  if (!group) return false;
  const h = ray.intersectObject(group, true).find(x => x.object.userData.flowerSpot !== undefined);
  if (!h || h.distance > 9) return false;
  const i = h.object.userData.flowerSpot, s = spots[i];
  if (carrying === i) return false;
  grabbed = { i, moved: false, dx: 0, dz: 0, canMove: !s.table && ((s.y > 1 && level === 1) || (s.y < 1 && level === 0)) };
  plane.constant = -s.y;
  if (grabbed.canMove && ray.ray.intersectPlane(plane, hit)) { grabbed.dx = s.x - hit.x; grabbed.dz = s.z - hit.z; }
  return true;
}
export function move(ray) {
  if (!grabbed || !grabbed.canMove || !ray.ray.intersectPlane(plane, hit)) return;
  const s = spots[grabbed.i], B = s.y > 1 ? BALCONY : GROUND, nx = Math.max(B.x0, Math.min(B.x1, hit.x + grabbed.dx)), nz = Math.max(B.z0, Math.min(B.z1, hit.z + grabbed.dz));
  if (Math.hypot(nx - s.x, nz - s.z) > 0.02) grabbed.moved = true;
  s.x = nx; s.z = nz; const holder = group.children[grabbed.i]; holder.position.set(nx, s.y, nz);
}
export function drop() {
  if (!grabbed) return false; const g = grabbed; grabbed = null;
  if (g.moved) { save(); rebuild(); } else openPicker(g.i);
  return true;
}
export const dragging = () => !!grabbed;
// 6 Dec: the hint that floats over the flowers nearest to you
export function hintSpots(out, px, pz) {
  if (!group || carrying !== null || grabbed || (picker && !picker.hidden)) return;
  for (const s of spots) if (s.k !== 'none' && !s.table) out.push({ key: 'flowers', text: 'Click the flowers to change them · drag to move them', x: s.x, y: s.y + (s.k === 'olive' ? 1.9 : 1.25) * SIZES[s.size || 0], z: s.z, range: 4 });
  for (const s of spots) if (s.table) out.push({ key: 'flowers-t', text: 'Click the flowers to change them', x: s.x, y: s.y + (s.sc > 0.5 ? 1.3 : 0.85) * SIZES[s.size || 0], z: s.z, range: 3 });
}
// ---- the choice for one place, like the paintings: a row of pictures
function buildPicker() {
  picker = document.createElement('section'); picker.className = 'panel fl-pick'; picker.hidden = true; picker.setAttribute('aria-label', 'Choose the flowers');
  const st = document.createElement('style'); st.textContent = `.fl-pick{left:50%;top:50%;transform:translate(-50%,-50%);z-index:6;padding:14px 16px;width:min(560px,calc(100vw - 24px));box-shadow:0 12px 40px #0008}
.fl-pick[hidden]{display:none}.fl-pick h2{margin:0 0 4px;font:600 18px Didot,Georgia,serif;display:flex;justify-content:space-between;align-items:center}.fl-pick h2 button{min-width:40px;min-height:40px;padding:0}
.fl-pick .grid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:8px}.fl-pick .grid button{padding:4px;min-height:0;display:flex;flex-direction:column;align-items:center;gap:4px;font-size:11.5px;line-height:1.2}
.fl-pick .grid img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:6px}.fl-pick .grid button[aria-pressed=true]{outline:3px solid #c99a3e}
.fl-pick small{color:#6b5f52}.fl-pick .sizes{display:flex;gap:8px;align-items:center;margin-top:10px;font-size:13px}.fl-pick .sizes button{min-height:40px;padding:4px 14px}.fl-pick .sizes button[aria-pressed=true]{outline:3px solid #c99a3e}@media(max-width:500px){.fl-pick .grid{grid-template-columns:repeat(3,1fr)}}`; document.head.appendChild(st);
  document.body.appendChild(picker);
  picker.addEventListener('pointerdown', e => e.stopPropagation());
  picker.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') picker.hidden = true; });
}
function openPicker(i) {
  const s = spots[i];
  picker.innerHTML = `<h2>Flowers for this place <button type="button" class="x" aria-label="Close">×</button></h2><small>${s.table ? 'Choose the flowers for this table.' : 'Press and drag the flowers to move them on this floor, or carry them with you, up or down the stairs.'}</small>${s.k !== 'none' && !s.table ? '<div style="margin-top:6px"><button type="button" class="carry">Carry them with you</button></div>' : ''}
    <div class="grid">${CHOICES.map(c => `<button type="button" data-k="${c.key}" aria-pressed="${c.key === s.k}">${c.key === 'none' ? '<span style="aspect-ratio:1;width:100%;display:grid;place-items:center;font-size:28px;background:#fbf5e8;border-radius:6px">∅</span>' : `<img alt="" src="st/flowers/thumb_${c.key}.webp">`}${c.name}</button>`).join('')}</div>`;
  const sz = document.createElement('div'); sz.className = 'sizes'; sz.setAttribute('role', 'group'); sz.setAttribute('aria-label', 'Size');
  sz.innerHTML = '<span>Size</span>' + SIZE_NAMES.map((n, k) => `<button type="button" data-size="${k}" aria-pressed="${k === (s.size || 0)}">${n}</button>`).join('');
  picker.querySelector('.grid').before(sz);
  sz.querySelectorAll('[data-size]').forEach(b => b.onclick = () => { s.size = +b.dataset.size; save(); rebuild(); sz.querySelectorAll('[data-size]').forEach(q => q.setAttribute('aria-pressed', String(q === b))); });
  picker.querySelector('.x').onclick = () => picker.hidden = true;
  const cb = picker.querySelector('.carry'); if (cb) cb.onclick = () => { carrying = i; picker.hidden = true; rebuild(); ctx.say && ctx.say('Carrying the flowers · put them down with E, on any floor'); };
  picker.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { s.k = b.dataset.k; save(); rebuild(); picker.hidden = true; });
  picker.hidden = false; picker.querySelector('.grid [data-k]').focus();
}

// 5 Dec: carrying an arrangement about the house, up and down the stairs
export const carried = () => carrying !== null;
export function putDown(x, z, floorY, level, yaw) {
  if (carrying === null) return false;
  const s = spots[carrying], B = level ? BALCONY : GROUND, fx = Math.sin(yaw), fz = -Math.cos(yaw);
  s.x = Math.max(B.x0, Math.min(B.x1, x + fx * 1.0)); s.z = Math.max(B.z0, Math.min(B.z1, z + fz * 1.0)); s.y = floorY;
  carrying = null; save(); rebuild(); return true;
}
