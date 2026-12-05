// Flower arrangements (5 Dec), made in Blender from Mathilda's six pictures (st/flowers/Flower_Set.json). There are four
// places in the hall: two at the front of the balcony and two inside the front doors. Click an arrangement to choose
// another for that place (like the paintings); press and drag one on the balcony to move it anywhere on the balcony.
// The remote can set all four at once. Standard: the original bouquets on the balcony, nothing by the doors.
import * as THREE from 'three';
import { load } from './roomsets.js';
const KEY = 'stm-manor-flowers2';
export const SETS = [['blush', 'Blush roses and copper beech'], ['crimson', 'Crimson amaryllis in stone'], ['ice', 'Ice-blue delphiniums in glass'],
  ['spruce', 'Norway spruce in a mossy pot'], ['white', 'White amaryllis urn'], ['plum', 'Plum callas in amber glass']].map(([key, name]) => ({ key, name }));
const CHOICES = [{ key: 'original', name: 'The original bouquet' }, ...SETS, { key: 'none', name: 'No flowers here' }];
const DEF = [[-2.7, 3.6, -6.05, 0.25, 'original'], [2.7, 3.6, -6.05, -0.25, 'original'], [-2.55, 0, 5.1, Math.PI - 0.3, 'none'], [2.55, 0, 5.1, Math.PI + 0.3, 'none']];
const BALCONY = { x0: -8.6, x1: 8.6, z0: -11.8, z1: -6.1 };   // where a balcony arrangement may stand
let spots = DEF.map(([x, y, z, ry, k]) => ({ x, y, z, ry, k }));
try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (Array.isArray(s) && s.length === 4) spots = s; } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(spots)); } catch (e) {} };
let ctx = null, group = null, bouquetTex = null, set = null, picker = null;
export function get() { const ks = new Set(spots.map(s => s.k)); return ks.size === 1 ? [...ks][0] : spots[0].k === 'original' && spots[2].k === 'none' && ks.size === 2 ? '' : 'mixed'; }
export function setAll(k) { spots.forEach((s, i) => s.k = !k ? (i < 2 ? 'original' : 'none') : k); save(); rebuild(); }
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
function rebuild() {
  if (!ctx) return;
  ctx.blockers.splice(0, ctx.blockers.length, ...ctx.blockers.filter(b => !b.flowers));
  group.clear();
  const needSet = spots.some(s => s.k !== 'original' && s.k !== 'none');
  if (needSet && !set) { load('Flower_Set', 'flowers').then(sc => { set = sc; rebuild(); }); }
  spots.forEach((s, i) => {
    const holder = new THREE.Group(); holder.position.set(s.x, s.y, s.z); holder.rotation.y = s.ry; holder.userData.spot = i; group.add(holder);
    if (s.k === 'none') return;
    if (s.k === 'original') {
      if (!bouquetTex) return;
      const h = 1.5, w = h * bouquetTex.image.width / bouquetTex.image.height;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h).translate(0, h / 2, 0), new THREE.MeshBasicMaterial({ map: bouquetTex, alphaTest: 0.35, side: THREE.DoubleSide, color: new THREE.Color(0.92, 0.9, 0.88) }));
      m.userData.billboard = true; holder.add(m);
    } else if (set) {
      const src = set.getObjectByName('Flowers_' + s.k); if (!src) return;
      const o = src.clone(true); o.scale.setScalar(s.y > 1 ? 1.1 : 1.15); tune(o); holder.add(o);
    }
    holder.traverse(m => { if (m.isMesh) m.userData.flowerSpot = i; });
    ctx.blockers.push({ x: s.x, z: s.z, r: 0.42, level: s.y > 1 ? 1 : 0, flowers: true });
  });
}
// the original bouquet is a flat picture: keep it turned to the visitor
export function tick(camera) { if (group) group.traverse(m => { if (m.userData.billboard) { const p = m.getWorldPosition(new THREE.Vector3()); m.rotation.y = Math.atan2(camera.position.x - p.x, camera.position.z - p.z) - m.parent.rotation.y; } }); }
// ---- press on an arrangement: a drag moves it (on the balcony), a click opens the choice for that place
let grabbed = null;
const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -3.6), hit = new THREE.Vector3();
export function grab(ray, level) {
  if (!group) return false;
  const h = ray.intersectObject(group, true).find(x => x.object.userData.flowerSpot !== undefined);
  if (!h || h.distance > 9) return false;
  const i = h.object.userData.flowerSpot, s = spots[i];
  grabbed = { i, moved: false, dx: 0, dz: 0, canMove: s.y > 1 && level === 1 };
  if (grabbed.canMove && ray.ray.intersectPlane(plane, hit)) { grabbed.dx = s.x - hit.x; grabbed.dz = s.z - hit.z; }
  return true;
}
export function move(ray) {
  if (!grabbed || !grabbed.canMove || !ray.ray.intersectPlane(plane, hit)) return;
  const s = spots[grabbed.i], nx = Math.max(BALCONY.x0, Math.min(BALCONY.x1, hit.x + grabbed.dx)), nz = Math.max(BALCONY.z0, Math.min(BALCONY.z1, hit.z + grabbed.dz));
  if (Math.hypot(nx - s.x, nz - s.z) > 0.02) grabbed.moved = true;
  s.x = nx; s.z = nz; const holder = group.children[grabbed.i]; holder.position.set(nx, s.y, nz);
}
export function drop() {
  if (!grabbed) return false; const g = grabbed; grabbed = null;
  if (g.moved) { save(); rebuild(); } else openPicker(g.i);
  return true;
}
export const dragging = () => !!grabbed;
// ---- the choice for one place, like the paintings: a row of pictures
function buildPicker() {
  picker = document.createElement('section'); picker.className = 'panel fl-pick'; picker.hidden = true; picker.setAttribute('aria-label', 'Choose the flowers');
  const st = document.createElement('style'); st.textContent = `.fl-pick{left:50%;top:50%;transform:translate(-50%,-50%);z-index:6;padding:14px 16px;width:min(560px,calc(100vw - 24px));box-shadow:0 12px 40px #0008}
.fl-pick[hidden]{display:none}.fl-pick h2{margin:0 0 4px;font:600 18px Didot,Georgia,serif;display:flex;justify-content:space-between;align-items:center}.fl-pick h2 button{min-width:40px;min-height:40px;padding:0}
.fl-pick .grid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:8px}.fl-pick .grid button{padding:4px;min-height:0;display:flex;flex-direction:column;align-items:center;gap:4px;font-size:11.5px;line-height:1.2}
.fl-pick .grid img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:6px}.fl-pick .grid button[aria-pressed=true]{outline:3px solid #c99a3e}
.fl-pick small{color:#6b5f52}@media(max-width:500px){.fl-pick .grid{grid-template-columns:repeat(3,1fr)}}`; document.head.appendChild(st);
  document.body.appendChild(picker);
  picker.addEventListener('pointerdown', e => e.stopPropagation());
  picker.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') picker.hidden = true; });
}
function openPicker(i) {
  const s = spots[i];
  picker.innerHTML = `<h2>Flowers for this place <button type="button" class="x" aria-label="Close">×</button></h2><small>${s.y > 1 ? 'On the balcony. Tip: press and drag the flowers to move them anywhere on the balcony.' : 'Inside the front doors.'}</small>
    <div class="grid">${CHOICES.map(c => `<button type="button" data-k="${c.key}" aria-pressed="${c.key === s.k}">${c.key === 'none' ? '<span style="aspect-ratio:1;width:100%;display:grid;place-items:center;font-size:28px;background:#fbf5e8;border-radius:6px">∅</span>' : `<img alt="" src="st/flowers/thumb_${c.key}.webp">`}${c.name}</button>`).join('')}</div>`;
  picker.querySelector('.x').onclick = () => picker.hidden = true;
  picker.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { s.k = b.dataset.k; save(); rebuild(); picker.hidden = true; });
  picker.hidden = false; picker.querySelector('[data-k]').focus();
}
